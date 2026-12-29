import React from 'react';

const TESTIMONIALS = [
  {
    initials: 'AP',
    color: '#F97316',
    name: 'Arjun Patel',
    loc: 'Ahmedabad · Solo traveler',
    text: '"Planned my entire Goa trip in 2 minutes. The budget breakdown was spot on — I came back with ₹1,200 to spare. Highly recommend!"',
  },
  {
    initials: 'PR',
    color: '#0F766E',
    name: 'Priya Reddy',
    loc: 'Hyderabad · Family trip',
    text: '"Finally a platform that understands middle-class budgets. The hidden gems section showed us places even locals forget to mention!"',
  },
  {
    initials: 'RK',
    color: '#6366F1',
    name: 'Rahul Kumar',
    loc: 'Delhi · Group trip',
    text: '"Used BudgetYatra for our Manali trip with 4 friends. Saved nearly ₹8,000 compared to what a travel agent quoted us. Absolute gem!"',
  },
];

export default function Testimonials() {
  return (
    <section className="by-section by-testi-section">
      <div className="by-sec-inner">
        <div className="by-sec-eyebrow">Traveler Stories</div>
        <h2 className="by-sec-title">Real trips. Real savings.</h2>

        <div className="by-testi-grid">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="by-testi-card">
              <div className="by-testi-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <p className="by-testi-text">{item.text}</p>
              <div className="by-testi-author">
                <div className="by-testi-avatar" style={{ background: item.color }} aria-hidden="true">
                  {item.initials}
                </div>
                <div>
                  <div className="by-testi-name">{item.name}</div>
                  <div className="by-testi-loc">{item.loc}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
