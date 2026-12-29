import React from 'react';

const FEATURES = [
  {
    icon: '🧠',
    bg: 'rgba(249,115,22,0.15)',
    title: 'AI Itinerary Generator',
    desc: "Day-by-day plan with timings, optimized for your budget, travel style, group size, and destination's highlights.",
  },
  {
    icon: '💰',
    bg: 'rgba(15,118,110,0.15)',
    title: 'Budget Optimizer',
    desc: 'Smart allocation across hotels, food, transport & activities. Maximizes experiences while staying within your ceiling.',
  },
  {
    icon: '📍',
    bg: 'rgba(99,102,241,0.15)',
    title: 'Hidden Gems Discovery',
    desc: 'Curated local favorites and underrated spots that guidebooks and other platforms completely miss.',
  },
  {
    icon: '📊',
    bg: 'rgba(245,158,11,0.15)',
    title: 'Visual Cost Breakdown',
    desc: 'Clear budget split across every category so you always know where your money is going before you leave.',
  },
  {
    icon: '🎙',
    bg: 'rgba(236,72,153,0.15)',
    title: 'Voice Planning',
    badge: 'v2',
    desc: 'Speak in Hindi or English. "Plan a 5-day Goa trip under ₹15,000 for 2 people" — planned for a future release.',
  },
  {
    icon: '📉',
    bg: 'rgba(16,185,129,0.15)',
    title: 'Price Prediction',
    badge: 'v2',
    desc: 'Seasonal travel predictions and dynamic pricing alerts — planned to help identify lower-cost travel windows.',
  },
  {
    icon: '⛅',
    bg: 'rgba(139,92,246,0.15)',
    title: 'Weather Intelligence',
    badge: 'v2',
    desc: 'Best-time-to-visit recommendations and weather snapshots tailored to your destination in an upcoming release.',
  },
  {
    icon: '🛡',
    bg: 'rgba(239,68,68,0.15)',
    title: 'Safety Tips & Hacks',
    desc: 'Destination-specific safety advice, travel hacks, local scam alerts, and money-saving tips from the AI.',
  },
  {
    icon: '🔗',
    bg: 'rgba(249,115,22,0.1)',
    title: 'Shareable Trip Links',
    desc: 'Generate a private share link for any saved trip plan and share it on WhatsApp or with travel buddies.',
  },
];

export default function AIFeatures() {
  return (
    <section id="features" className="by-section by-ai-section">
      <div className="by-sec-inner">
        <div className="by-sec-eyebrow">AI Features</div>
        <h2 className="by-sec-title">
          Not a booking app.
          <br />
          A travel planning brain.
        </h2>
        <p className="by-sec-sub">
          Every feature is designed to stretch your rupee further and delight you with unexpected discoveries.
        </p>

        <div className="by-ai-grid">
          {FEATURES.map((feat) => (
            <div key={feat.title} className="by-ai-card">
              <div className="by-ai-icon" style={{ background: feat.bg }} aria-hidden="true">
                {feat.icon}
              </div>
              <div className="by-ai-card-title">
                <span>{feat.title}</span>
                {feat.badge && <span className="by-ai-pill">{feat.badge}</span>}
              </div>
              <div className="by-ai-card-desc">{feat.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
