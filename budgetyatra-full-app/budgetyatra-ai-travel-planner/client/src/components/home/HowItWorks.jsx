import React from 'react';

const STEPS = [
  {
    num: '01 / 03',
    icon: '📝',
    bg: '#FFF7ED',
    title: 'Enter your constraints',
    desc: "Tell us where you want to go, your total budget, number of days, and travel style. That's it — no signup needed.",
  },
  {
    num: '02 / 03',
    icon: '🧠',
    bg: '#F0FDFA',
    title: 'AI builds your plan',
    desc: 'Our AI engine finds best-value hotels, restaurants, local transport options & must-visit attractions — all optimized for your budget.',
  },
  {
    num: '03 / 03',
    icon: '✈️',
    bg: '#EFF6FF',
    title: 'Travel with confidence',
    desc: 'Download your complete trip plan as a PDF, share it with friends, and discover hidden gems that locals love.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="by-section by-how-section">
      <div className="by-sec-inner">
        <div className="by-sec-eyebrow">How It Works</div>
        <h2 className="by-sec-title">
          From budget to full itinerary
          <br />
          in under 10 seconds
        </h2>

        <div className="by-how-grid">
          {STEPS.map((step, idx) => (
            <div key={step.num} className="by-how-card">
              <div className="by-how-num">{step.num}</div>
              <div className="by-how-icon-wrap" style={{ background: step.bg }} aria-hidden="true">
                {step.icon}
              </div>
              <div className="by-how-card-title">{step.title}</div>
              <div className="by-how-card-desc">{step.desc}</div>
              {idx < STEPS.length - 1 && <div className="by-how-connector" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
