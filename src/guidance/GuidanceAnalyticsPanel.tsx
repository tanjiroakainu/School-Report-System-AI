import { useMemo, useState } from 'react';
import type { ReviewRecord, StudentSubmission } from '../model/types';
import {
  AreaChart,
  BarsChart,
  Frame,
  LineChart,
  type HoverPoint,
} from '../view/analytics/InteractiveCharts';

type Timeframe = '1W' | '1M' | '3M';

interface GuidanceAnalyticsPanelProps {
  reviews: ReviewRecord[];
  submissions: StudentSubmission[];
}

const TIMEFRAME_DAYS: Record<Timeframe, number> = { '1W': 7, '1M': 30, '3M': 90 };

function toTime(value: string | undefined): number | null {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? ms : null;
}

function makeSeries(
  timestamps: string[],
  sinceMs: number,
  bucketCount: number,
  windowDays: number,
): number[] {
  const out = Array.from({ length: bucketCount }, () => 0);
  const bucketSizeMs = (windowDays * 24 * 60 * 60 * 1000) / bucketCount;
  timestamps.forEach((value) => {
    const ms = toTime(value);
    if (ms === null || ms < sinceMs) return;
    const raw = Math.floor((ms - sinceMs) / bucketSizeMs);
    const idx = Math.max(0, Math.min(bucketCount - 1, raw));
    out[idx] += 1;
  });
  return out;
}

export default function GuidanceAnalyticsPanel({ reviews, submissions }: GuidanceAnalyticsPanelProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [activeChart, setActiveChart] = useState('review-status');
  const [hovered, setHovered] = useState<HoverPoint | null>(null);

  const nowMs = Date.now();
  const windowDays = TIMEFRAME_DAYS[timeframe];
  const sinceMs = nowMs - windowDays * 24 * 60 * 60 * 1000;
  const bucketCount = timeframe === '1W' ? 7 : timeframe === '1M' ? 6 : 9;
  const bucketLabels = Array.from({ length: bucketCount }, (_, i) => `P${i + 1}`);

  const recentReviews = reviews.filter((r) => {
    const ms = toTime(r.updatedAt);
    return ms !== null && ms >= sinceMs;
  });
  const recentSubmissions = submissions.filter((s) => {
    const ms = toTime(s.createdAt);
    return ms !== null && ms >= sinceMs;
  });

  const reviewPending = recentReviews.filter((r) => r.status === 'pending').length;
  const reviewReviewed = recentReviews.filter((r) => r.status === 'reviewed').length;
  const reviewResolved = recentReviews.filter((r) => r.status === 'resolved').length;
  const submissionPending = recentSubmissions.filter((s) => s.status === 'pending').length;
  const submissionApproved = recentSubmissions.filter((s) => s.status === 'approved').length;
  const submissionRejected = recentSubmissions.filter((s) => s.status === 'rejected').length;
  const noteCount = recentReviews.reduce(
    (acc, review) => acc + review.history.filter((h) => h.action === 'commented').length,
    0,
  );

  const reviewSeries = makeSeries(
    recentReviews.map((r) => r.updatedAt),
    sinceMs,
    bucketCount,
    windowDays,
  );
  const submissionSeries = makeSeries(
    recentSubmissions.map((s) => s.createdAt),
    sinceMs,
    bucketCount,
    windowDays,
  );
  const interactionSeries = makeSeries(
    submissions.flatMap((s) => (s.comments ?? []).map((c) => c.timestamp)),
    sinceMs,
    bucketCount,
    windowDays,
  );

  const chartData = useMemo(
    () => ({
      'review-status': {
        label: 'Review status distribution',
        subtitle: `Review records in ${timeframe}`,
        labels: ['Pending', 'Reviewed', 'Resolved'],
        values: [reviewPending, reviewReviewed, reviewResolved],
      },
      'submission-status': {
        label: 'Submission status distribution',
        subtitle: `Submission records in ${timeframe}`,
        labels: ['Pending', 'Approved', 'Rejected'],
        values: [submissionPending, submissionApproved, submissionRejected],
      },
      'review-trend': {
        label: 'Review trend',
        subtitle: `Updates across ${timeframe}`,
        labels: bucketLabels,
        values: reviewSeries,
      },
      'submission-trend': {
        label: 'Submission trend',
        subtitle: `Created entries across ${timeframe}`,
        labels: bucketLabels,
        values: submissionSeries,
      },
      'interaction-area': {
        label: 'Interaction engagement',
        subtitle: `Comments/notes in ${timeframe}`,
        labels: bucketLabels,
        values: interactionSeries,
      },
      'workload-overview': {
        label: 'Guidance workload',
        subtitle: `Current totals + ${timeframe} notes`,
        labels: ['Open reviews', 'Open submissions', 'Notes'],
        values: [reviews.filter((r) => r.status === 'pending').length, submissions.filter((s) => s.status === 'pending').length, noteCount],
      },
    }),
    [
      timeframe,
      reviewPending,
      reviewReviewed,
      reviewResolved,
      submissionPending,
      submissionApproved,
      submissionRejected,
      bucketLabels,
      reviewSeries,
      submissionSeries,
      interactionSeries,
      reviews,
      submissions,
      noteCount,
    ],
  );

  const active = chartData[activeChart as keyof typeof chartData];

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="sbrs-section-title">Guidance analytics</h2>
            <p className="sbrs-section-desc">Interactive charts powered by your real review and submission records.</p>
          </div>
          <div className="flex gap-2">
            {(['1W', '1M', '3M'] as Timeframe[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTimeframe(item)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                  timeframe === item
                    ? 'border-red-500 bg-red-600 text-white'
                    : 'border-red-200 bg-white text-red-700'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" onMouseLeave={() => setHovered(null)}>
        <Frame title="Review Status" subtitle={chartData['review-status'].subtitle} active={activeChart === 'review-status'} onClick={() => setActiveChart('review-status')}>
          <BarsChart
            chartTitle={chartData['review-status'].label}
            labels={chartData['review-status'].labels}
            values={chartData['review-status'].values}
            colors={['bg-amber-500', 'bg-sky-500', 'bg-emerald-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame title="Submission Status" subtitle={chartData['submission-status'].subtitle} active={activeChart === 'submission-status'} onClick={() => setActiveChart('submission-status')}>
          <BarsChart
            chartTitle={chartData['submission-status'].label}
            labels={chartData['submission-status'].labels}
            values={chartData['submission-status'].values}
            colors={['bg-amber-500', 'bg-emerald-500', 'bg-rose-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame title="Workload Overview" subtitle={chartData['workload-overview'].subtitle} active={activeChart === 'workload-overview'} onClick={() => setActiveChart('workload-overview')}>
          <BarsChart
            chartTitle={chartData['workload-overview'].label}
            labels={chartData['workload-overview'].labels}
            values={chartData['workload-overview'].values}
            colors={['bg-violet-500', 'bg-blue-500', 'bg-rose-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame title="Review Trend" subtitle={chartData['review-trend'].subtitle} active={activeChart === 'review-trend'} onClick={() => setActiveChart('review-trend')}>
          <LineChart
            chartTitle={chartData['review-trend'].label}
            labels={chartData['review-trend'].labels}
            values={chartData['review-trend'].values}
            color="#f43f5e"
            onHover={setHovered}
          />
        </Frame>
        <Frame title="Submission Trend" subtitle={chartData['submission-trend'].subtitle} active={activeChart === 'submission-trend'} onClick={() => setActiveChart('submission-trend')}>
          <LineChart
            chartTitle={chartData['submission-trend'].label}
            labels={chartData['submission-trend'].labels}
            values={chartData['submission-trend'].values}
            color="#38bdf8"
            onHover={setHovered}
          />
        </Frame>
        <Frame title="Interaction Area" subtitle={chartData['interaction-area'].subtitle} active={activeChart === 'interaction-area'} onClick={() => setActiveChart('interaction-area')}>
          <AreaChart
            chartTitle={chartData['interaction-area'].label}
            labels={chartData['interaction-area'].labels}
            values={chartData['interaction-area'].values}
            onHover={setHovered}
          />
        </Frame>
      </section>

      <section className="sbrs-card">
        <h3 className="text-lg font-semibold text-red-950">Selected chart data</h3>
        <p className="mt-1 text-sm text-red-900/80">{active.label} · {timeframe}</p>
        {hovered ? (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-900">
            {hovered.chartTitle}: {hovered.label} = {hovered.value}
          </p>
        ) : (
          <p className="mt-3 rounded-xl border border-red-100 bg-red-50/50 px-3 py-2 text-xs text-red-800/80">
            Hover any point/bar to see exact numeric records.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          {active.values.map((value: number, index: number) => (
            <span key={`${value}-${index}`} className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800">
              {(active as { labels?: string[] }).labels?.[index] ?? `Point ${index + 1}`}: {value}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
