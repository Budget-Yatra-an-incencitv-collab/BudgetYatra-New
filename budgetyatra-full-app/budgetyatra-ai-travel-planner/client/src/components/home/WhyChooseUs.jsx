import React from 'react';

const ROWS = [
  ['Budget-first planning', { text: '✓ Core', cls: 'by-our-col by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['AI itinerary generation', { text: '✓ Full AI', cls: 'by-our-col by-check' }, { text: 'Partial', cls: 'by-partial' }, { text: '✗', cls: 'by-cross' }, { text: 'Partial', cls: 'by-partial' }, { text: '✗', cls: 'by-cross' }],
  ['Total trip cost estimator', { text: '✓', cls: 'by-our-col by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['Hidden gems discovery', { text: '✓', cls: 'by-our-col by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✓', cls: 'by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['India budget tier support', { text: '✓ Core', cls: 'by-our-col by-check' }, { text: 'Partial', cls: 'by-partial' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['Voice planning (Hindi)', { text: '✓ v2', cls: 'by-our-col by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['Offline PDF download', { text: '✓', cls: 'by-our-col by-check' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }, { text: '✗', cls: 'by-cross' }],
  ['Free to use', { text: '✓', cls: 'by-our-col by-check' }, { text: 'Freemium', cls: 'by-partial' }, { text: '✓', cls: 'by-check' }, { text: '✓', cls: 'by-check' }, { text: '✓', cls: 'by-check' }],
];

export default function WhyChooseUs() {
  return (
    <section id="compare" className="by-section by-compare-section">
      <div className="by-sec-inner">
        <div className="by-sec-eyebrow">Competitor Analysis</div>
        <h2 className="by-sec-title">Why BudgetYatra wins</h2>
        <p className="by-sec-sub">
          India&apos;s 300M middle-class travelers deserve better than a booking engine. Here&apos;s what sets us apart.
        </p>

        <div className="by-table-scroll">
          <table className="by-compare-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th className="by-our-col">
                  BudgetYatra ✦
                </th>
                <th>MakeMyTrip</th>
                <th>TripAdvisor</th>
                <th>Google Travel</th>
                <th>Booking.com</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([feature, ...cols]) => (
                <tr key={feature}>
                  <td>{feature}</td>
                  {cols.map((col, idx) => (
                    <td key={idx} className={col.cls}>
                      {col.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
