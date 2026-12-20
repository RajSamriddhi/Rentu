import React, { useState } from 'react';

interface HowItWorksSectionProps {
  onExploreGear?: () => void;
  onOpenDropGear?: () => void;
  onOpenDropWish?: () => void;
  onOpenAuth?: () => void;
  onViewCommunity?: () => void;
  showCommunityLink?: boolean;
}

const STEPS = [
  {
    n: '01',
    title: 'Find gear',
    body: 'Browse cameras, tools, camping equipment or tech from nearby neighbours and pick your dates.',
    tint: 'tile-pink',
    radius: 'rounded-[1.75rem_1.75rem_1.75rem_5rem]',
  },
  {
    n: '02',
    title: 'Meet & verify',
    body: 'Coordinate pickup via chat and confirm the handoff with a secure 6-digit code on your phone.',
    tint: 'tile-sky',
    radius: 'rounded-[1.75rem_5rem_1.75rem_1.75rem]',
  },
  {
    n: '03',
    title: 'Return & review',
    body: 'Return on time, verify the return handover, and build your trusted neighbour rating.',
    tint: 'tile-mint',
    radius: 'rounded-[5rem_1.75rem_1.75rem_1.75rem]',
  },
];

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = () => {
  const [active, setActive] = useState(0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="section-head mb-8">
        <span className="num">04</span>
        <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-ink">How Rentu works</h2>
        <span className="hidden sm:inline text-ink-secondary font-medium">Simple, secure peer rentals in three steps.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {STEPS.map((s, i) => {
          const on = active === i;
          return (
            <button
              key={s.n}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className={`text-left border-2 border-[#1A1A1A] ${s.radius} p-7 min-h-[250px] flex flex-col gap-4 lift cursor-pointer transition-shadow ${
                on ? `${s.tint} shadow-xl` : 'bg-surface text-ink shadow-none'
              }`}
            >
              <span className="font-display font-extrabold text-7xl sm:text-8xl leading-[0.8] tracking-tighter">{s.n}</span>
              <h3 className="font-display font-extrabold text-2xl">{s.title}</h3>
              <p className="text-[15px] leading-relaxed">{s.body}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
