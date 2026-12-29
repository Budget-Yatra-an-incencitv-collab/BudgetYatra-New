import React from 'react';

const DESTINATIONS = [
  {
    name: 'Goa',
    tagline: 'Beaches, culture & nightlife',
    priceBadge: 'from ₹2,400/day',
    from: '5 days · ₹12K–18K',
    className: 'dest-goa',
    budget: 15000,
    days: 5,
    travellers: 2,
  },
  {
    name: 'Manali',
    tagline: 'Mountains, snow & adventure',
    priceBadge: 'from ₹3,000/day',
    from: '6 days · ₹16K–24K',
    className: 'dest-manali',
    budget: 20000,
    days: 6,
    travellers: 2,
  },
  {
    name: 'Rajasthan',
    tagline: 'Forts, deserts & royal culture',
    priceBadge: 'from ₹3,100/day',
    from: '7 days · ₹20K–28K',
    className: 'dest-raj',
    budget: 22000,
    days: 7,
    travellers: 2,
  },
  {
    name: 'Kerala',
    tagline: 'Backwaters, spices & serenity',
    priceBadge: 'from ₹3,200/day',
    from: '5 days · ₹14K–22K',
    className: 'dest-kerala',
    budget: 18000,
    days: 5,
    travellers: 2,
  },
  {
    name: 'Kashmir',
    tagline: 'Paradise on earth',
    priceBadge: 'from ₹3,800/day',
    from: '6 days · ₹20K–30K',
    className: 'dest-kashmir',
    budget: 25000,
    days: 6,
    travellers: 2,
  },
  {
    name: 'Ooty',
    tagline: 'Nilgiri hills & tea gardens',
    priceBadge: 'from ₹2,200/day',
    from: '4 days · ₹8K–14K',
    className: 'dest-ooty',
    budget: 12000,
    days: 4,
    travellers: 2,
  },
  {
    name: 'Varanasi',
    tagline: 'Ghats, spirituality & culture',
    priceBadge: 'from ₹2,000/day',
    from: '3 days · ₹6K–12K',
    className: 'dest-varanasi',
    budget: 10000,
    days: 3,
    travellers: 2,
  },
  {
    name: 'Andaman',
    tagline: 'Islands, coral & turquoise sea',
    priceBadge: 'from ₹3,500/day',
    from: '7 days · ₹22K–35K',
    className: 'dest-andaman',
    budget: 30000,
    days: 7,
    travellers: 2,
  },
];

export default function PopularDestinations({ onSelectDestination }) {
  return (
    <section id="destinations" className="by-section by-dest-section">
      <div className="by-sec-inner">
        <div className="by-sec-eyebrow">Popular Destinations</div>
        <h2 className="by-sec-title">Trending on BudgetYatra</h2>
        <p className="by-sec-sub">
          Indicative budget ranges for Indian travelers. Click any destination to auto-fill the planner.
        </p>

        <div className="by-dest-grid">
          {DESTINATIONS.map((dest) => (
            <button
              key={dest.name}
              type="button"
              className="by-dest-card"
              onClick={() => onSelectDestination(dest)}
            >
              <div className={`by-dest-thumb ${dest.className}`}>
                <span className="by-dest-price-badge">{dest.priceBadge}</span>
              </div>
              <div className="by-dest-info">
                <div className="by-dest-name">{dest.name}</div>
                <div className="by-dest-tagline">{dest.tagline}</div>
                <div className="by-dest-from">{dest.from}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
