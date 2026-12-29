import React, { useEffect, useState } from 'react';

const LOADER_MESSAGES = [
  'Analyzing your destination…',
  'Planning stays for your budget…',
  'Curating local food spots…',
  'Building your day-wise itinerary…',
  'Calculating estimated expense breakdown…',
  'Discovering hidden gems & travel tips…',
];

export default function Loader({ isVisible, mode = 'overlay', message }) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!isVisible || message) return undefined;
    setMsgIdx(0);
    const interval = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % LOADER_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [isVisible, message]);

  if (!isVisible) return null;

  const displayMsg = message || LOADER_MESSAGES[msgIdx];

  if (mode === 'inline') {
    return (
      <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3">
        <div className="by-loader-ring" aria-hidden="true" />
        <p className="by-loader-text">{displayMsg}</p>
      </div>
    );
  }

  return (
    <div className="by-loading-overlay" role="status" aria-live="polite" aria-busy="true">
      <div className="by-loader-ring" aria-hidden="true" />
      <div className="by-loader-text">{displayMsg}</div>
      <div className="by-loader-sub">
        Generating a personalized trip with Groq AI. This usually takes a few seconds.
      </div>
    </div>
  );
}
