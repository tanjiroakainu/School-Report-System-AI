import type { CSSProperties } from 'react';

const HEARTS = [
  { left: '4%', delay: '0s', duration: '9s', size: '16px', opacity: 0.4 },
  { left: '12%', delay: '1.2s', duration: '11s', size: '14px', opacity: 0.35 },
  { left: '20%', delay: '2.4s', duration: '10s', size: '18px', opacity: 0.42 },
  { left: '28%', delay: '0.6s', duration: '12s', size: '15px', opacity: 0.3 },
  { left: '36%', delay: '3s', duration: '9s', size: '20px', opacity: 0.45 },
  { left: '46%', delay: '1.8s', duration: '13s', size: '13px', opacity: 0.3 },
  { left: '56%', delay: '2.7s', duration: '10s', size: '17px', opacity: 0.38 },
  { left: '66%', delay: '0.9s', duration: '11s', size: '16px', opacity: 0.33 },
  { left: '74%', delay: '3.3s', duration: '12s', size: '14px', opacity: 0.28 },
  { left: '82%', delay: '1.5s', duration: '9s', size: '19px', opacity: 0.44 },
  { left: '90%', delay: '2.1s', duration: '10s', size: '15px', opacity: 0.34 },
  { left: '96%', delay: '3.8s', duration: '12s', size: '13px', opacity: 0.3 },
];

export default function FloatingHearts() {
  return (
    <div className="floating-hearts" aria-hidden>
      {HEARTS.map((heart, index) => {
        const style: CSSProperties = {
          left: heart.left,
          animationDelay: heart.delay,
          animationDuration: heart.duration,
          fontSize: heart.size,
          opacity: heart.opacity,
        };
        return (
          <span key={`heart-${index}`} className="floating-heart" style={style}>
            ❤
          </span>
        );
      })}
    </div>
  );
}
