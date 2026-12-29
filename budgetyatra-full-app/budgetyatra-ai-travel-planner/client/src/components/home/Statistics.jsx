import React from 'react';

const STATS = [
  { value: '50K+', label: 'Trips Planned' },
  { value: '₹2.1Cr', label: 'Saved by Travelers' },
  { value: '320+', label: 'Destinations' },
  { value: '4.8★', label: 'User Rating' },
];

export default function Statistics() {
  return (
    <div className="by-stats-row fade-up delay-4" aria-label="Platform statistics">
      {STATS.map((stat) => (
        <div key={stat.label} className="by-stat">
          <div className="by-stat-n">{stat.value}</div>
          <div className="by-stat-l">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
