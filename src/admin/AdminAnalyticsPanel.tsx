import { useMemo, useState } from 'react';
import type { Account, ReviewRecord, StudentSubmission } from '../model/types';
import {
  AreaChart,
  BarsChart,
  Frame,
  LineChart,
  type HoverPoint,
} from '../view/analytics/InteractiveCharts';

interface AdminAnalyticsPanelProps {
  accounts: Account[];
  reviews: ReviewRecord[];
  submissions: StudentSubmission[];
}

type Timeframe = '1W' | '1M' | '3M';

const TIMEFRAME_DAYS: Record<Timeframe, number> = { '1W': 7, '1M': 30, '3M': 90 };

function toTime(value: string | undefined): number | null {
  if (!value) return null;
  const ms = new Date(value).getTime();
  return Number.isFinite(ms) ? ms : null;
}

function buildSeries(
  points: Array<{ ts?: string }>,
  getTs: (point: { ts?: string }) => string | undefined,
  sinceMs: number,
  bucketCount: number,
  spanDays: number,
): number[] {
  const data = Array.from({ length: bucketCount }, () => 0);
  const bucketSizeMs = (spanDays * 24 * 60 * 60 * 1000) / bucketCount;
  points.forEach((point) => {
    const ms = toTime(getTs(point));
    if (ms === null || ms < sinceMs) return;
    const raw = Math.floor((ms - sinceMs) / bucketSizeMs);
    const idx = Math.max(0, Math.min(bucketCount - 1, raw));
    data[idx] += 1;
  });
  return data;
}

export default function AdminAnalyticsPanel({ accounts, reviews, submissions }: AdminAnalyticsPanelProps) {
  const [activeChart, setActiveChart] = useState<string>('status-breakdown');
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [hovered, setHovered] = useState<HoverPoint | null>(null);

  const nowMs = Date.now();
  const windowDays = TIMEFRAME_DAYS[timeframe];
  const sinceMs = nowMs - windowDays * 24 * 60 * 60 * 1000;
  const bucketCount = timeframe === '1W' ? 7 : timeframe === '1M' ? 6 : 9;
  const bucketLabels = Array.from({ length: bucketCount }, (_, i) => `P${i + 1}`);

  const recentSubmissions = submissions.filter((s) => {
    const ms = toTime(s.createdAt);
    return ms !== null && ms >= sinceMs;
  });
  const recentReviews = reviews.filter((r) => {
    const ms = toTime(r.updatedAt);
    return ms !== null && ms >= sinceMs;
  });

  const approved = recentSubmissions.filter((s) => s.status === 'approved').length;
  const rejected = recentSubmissions.filter((s) => s.status === 'rejected').length;
  const pending = recentSubmissions.filter((s) => s.status === 'pending').length;
  const reviewed = recentReviews.filter((r) => r.status === 'reviewed').length;
  const resolved = recentReviews.filter((r) => r.status === 'resolved').length;
  const admins = accounts.filter((a) => a.role === 'admin').length;
  const guidance = accounts.filter((a) => a.role === 'guidance').length;
  const students = accounts.filter((a) => a.role === 'student').length;

  const submissionsSeries = buildSeries(
    recentSubmissions.map((s) => ({ ts: s.createdAt })),
    (p) => p.ts,
    sinceMs,
    bucketCount,
    windowDays,
  );
  const reviewsSeries = buildSeries(
    recentReviews.map((r) => ({ ts: r.updatedAt })),
    (p) => p.ts,
    sinceMs,
    bucketCount,
    windowDays,
  );
  const commentsSeries = buildSeries(
    submissions.flatMap((s) => (s.comments ?? []).map((c) => ({ ts: c.timestamp }))),
    (p) => p.ts,
    sinceMs,
    bucketCount,
    windowDays,
  );

  const chartData = useMemo(
    () => ({
      'status-breakdown': {
        label: 'Submission statuses',
        subtitle: `Records created in ${timeframe}`,
        labels: ['Pending', 'Approved', 'Rejected'],
        values: [pending, approved, rejected],
      },
      'review-outcomes': {
        label: 'Review outcomes',
        subtitle: `Review updates in ${timeframe}`,
        labels: ['Reviewed', 'Resolved', 'Pending'],
        values: [reviewed, resolved, reviews.length - reviewed - resolved],
      },
      'role-distribution': {
        label: 'Role distribution',
        subtitle: 'Current active accounts',
        labels: ['Admin', 'Guidance', 'Student'],
        values: [admins, guidance, students],
      },
      'submission-trend': {
        label: 'Submission trend',
        subtitle: `Buckets across ${timeframe}`,
        labels: bucketLabels,
        values: submissionsSeries,
      },
      'review-trend': {
        label: 'Review activity',
        subtitle: `Buckets across ${timeframe}`,
        labels: bucketLabels,
        values: reviewsSeries,
      },
      'comment-engagement': {
        label: 'Comment engagement',
        subtitle: `Comment events in ${timeframe}`,
        labels: bucketLabels,
        values: commentsSeries,
      },
    }),
    [timeframe, pending, approved, rejected, reviewed, resolved, reviews.length, admins, guidance, students, bucketLabels, submissionsSeries, reviewsSeries, commentsSeries],
  );

  const active = chartData[activeChart as keyof typeof chartData];

  return (
    <div className="space-y-6">
      <section className="sbrs-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="sbrs-section-title">Analytics charts</h2>
            <p className="sbrs-section-desc">Hover each chart point to view exact records from live system data.</p>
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
        <Frame
          title="Status Breakdown"
          subtitle={chartData['status-breakdown'].subtitle}
          active={activeChart === 'status-breakdown'}
          onClick={() => setActiveChart('status-breakdown')}
        >
          <BarsChart
            chartTitle={chartData['status-breakdown'].label}
            labels={chartData['status-breakdown'].labels}
            values={chartData['status-breakdown'].values}
            colors={['bg-amber-500', 'bg-emerald-500', 'bg-rose-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame
          title="Review Outcomes"
          subtitle={chartData['review-outcomes'].subtitle}
          active={activeChart === 'review-outcomes'}
          onClick={() => setActiveChart('review-outcomes')}
        >
          <BarsChart
            chartTitle={chartData['review-outcomes'].label}
            labels={chartData['review-outcomes'].labels}
            values={chartData['review-outcomes'].values}
            colors={['bg-sky-500', 'bg-emerald-600', 'bg-amber-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame
          title="Role Distribution"
          subtitle={chartData['role-distribution'].subtitle}
          active={activeChart === 'role-distribution'}
          onClick={() => setActiveChart('role-distribution')}
        >
          <BarsChart
            chartTitle={chartData['role-distribution'].label}
            labels={chartData['role-distribution'].labels}
            values={chartData['role-distribution'].values}
            colors={['bg-violet-500', 'bg-blue-500', 'bg-rose-500']}
            onHover={setHovered}
          />
        </Frame>
        <Frame
          title="Submission Trend"
          subtitle={chartData['submission-trend'].subtitle}
          active={activeChart === 'submission-trend'}
          onClick={() => setActiveChart('submission-trend')}
        >
          <LineChart
            chartTitle={chartData['submission-trend'].label}
            labels={chartData['submission-trend'].labels}
            values={chartData['submission-trend'].values}
            color="#38bdf8"
            onHover={setHovered}
          />
        </Frame>
        <Frame
          title="Review Trend"
          subtitle={chartData['review-trend'].subtitle}
          active={activeChart === 'review-trend'}
          onClick={() => setActiveChart('review-trend')}
        >
          <LineChart
            chartTitle={chartData['review-trend'].label}
            labels={chartData['review-trend'].labels}
            values={chartData['review-trend'].values}
            color="#f43f5e"
            onHover={setHovered}
          />
        </Frame>
        <Frame
          title="Comment Engagement"
          subtitle={chartData['comment-engagement'].subtitle}
          active={activeChart === 'comment-engagement'}
          onClick={() => setActiveChart('comment-engagement')}
        >
          <AreaChart
            chartTitle={chartData['comment-engagement'].label}
            labels={chartData['comment-engagement'].labels}
            values={chartData['comment-engagement'].values}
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
            Hover a bar/point in any chart to inspect exact record values.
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
