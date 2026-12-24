import React from 'react';
import { ArrowRight, Plus, Search, ShieldCheck, Users, Wallet } from 'lucide-react';

interface HeroSectionProps {
  onOpenDropGear: () => void;
  onOpenDropWish?: () => void;
  onGetStarted: () => void;
  itemsCount?: number;
  requestsCount?: number;
  activeUsersCount?: number;
  isLoading?: boolean;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  onSearch?: () => void;
  onOpenUserProfile?: (userId: string) => void;
}

const Spark: React.FC<{ className?: string; fill?: string }> = ({ className, fill = '#1A1A1A' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill={fill} />
  </svg>
);

const Blob: React.FC<{ className?: string; fill: string }> = ({ className, fill }) => (
  <svg viewBox="0 0 500 400" aria-hidden="true" className={className}>
    <path d="M421 61c56 41 73 128 44 196s-108 118-184 116-151-55-170-128S45 72 113 37s252-17 308 24z" fill={fill} />
  </svg>
);

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenDropGear,
  onGetStarted,
  itemsCount = 0,
  activeUsersCount = 0,
  isLoading = false,
  searchQuery,
  setSearchQuery,
  onSearch,
}) => {
  const fmt = (n: number | string) => (isLoading ? '…' : n);

  return (
    <section className="bg-canvas transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-5 auto-rows-[minmax(130px,auto)]">

          {/* Big headline tile */}
          <div className="col-span-2 lg:col-span-7 lg:row-span-3 relative overflow-hidden tile-pink border-2 border-[#1A1A1A] rounded-[2rem_2rem_2rem_5.5rem] p-7 sm:p-11 flex flex-col justify-between gap-8">
            <Blob fill="#FFAFCB" className="absolute -right-24 -top-16 w-[420px] pointer-events-none dark:hidden" />
            <Spark className="absolute right-10 top-10 w-10 h-10 sm:w-12 sm:h-12" />

            <div className="relative space-y-5">
              <span className="inline-flex eyebrow bg-pastel-cream border-2 border-[#1A1A1A] rounded-full px-3 py-1.5">
                Peer-to-peer neighbourhood rentals
              </span>
              <h1 className="font-display font-extrabold text-[2.75rem] sm:text-6xl xl:text-7xl leading-[0.95] tracking-tight text-[#1A1A1A]">
                Rent, lend, borrow{' '}
                <span className="inline-block bg-pastel-cream border-2 border-[#1A1A1A] rounded-2xl px-3 -rotate-2 mt-2">anything</span>{' '}
                &amp; everything.
              </h1>
              <p className="text-base sm:text-lg leading-relaxed max-w-md text-[#1A1A1A]">
                Borrow cameras, camping gear, tools and tech for a fraction of the retail cost — or earn by lending yours.
              </p>
            </div>

            <div className="relative space-y-4">
              {setSearchQuery && (
                <form
                  onSubmit={(e) => { e.preventDefault(); (onSearch || onGetStarted)(); }}
                  className="flex items-center gap-2 bg-white border-2 border-[#1A1A1A] rounded-2xl pl-4 pr-2 max-w-lg focus-within:shadow-md transition-shadow"
                >
                  <Search className="w-5 h-5 text-[#1A1A1A] shrink-0" aria-hidden="true" />
                  <label htmlFor="hero-search" className="sr-only">Search gear</label>
                  <input
                    id="hero-search"
                    value={searchQuery || ''}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Try “camera”, “tent” or “drill”"
                    className="flex-1 bg-transparent border-0 outline-none py-3.5 text-base text-[#1A1A1A] placeholder:text-[#6B655D]"
                  />
                  <button type="submit" className="bg-pastel-butter border-2 border-[#1A1A1A] rounded-xl px-3 py-1.5 text-sm font-bold text-[#1A1A1A] press">
                    Search
                  </button>
                </form>
              )}
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={onGetStarted} className="btn-ink text-base cursor-pointer">
                  Explore gear <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDropGear}
                  className="inline-flex items-center gap-2 bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] rounded-2xl px-5 py-3 font-bold shadow-md press cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> List an item
                </button>
              </div>
            </div>
          </div>

          {/* Items listed */}
          <div className="col-span-2 lg:col-span-5 tile-mint border-2 border-[#1A1A1A] rounded-[1.75rem] p-6 sm:p-7 flex items-end justify-between gap-3">
            <div>
              <div className="font-display font-extrabold text-6xl sm:text-7xl leading-[0.9] tracking-tighter">{fmt(itemsCount)}</div>
              <div className="font-bold mt-2">items listed</div>
            </div>
            <span className="eyebrow">01 / Live</span>
          </div>

          {/* Neighbours */}
          <div className="col-span-1 lg:col-span-2 tile-sky border-2 border-[#1A1A1A] rounded-[1.75rem_1.75rem_1.75rem_3.5rem] p-5 flex flex-col justify-between">
            <Users className="w-7 h-7" aria-hidden="true" />
            <div>
              <div className="font-display font-extrabold text-3xl sm:text-4xl leading-none">{fmt(activeUsersCount || '100+')}</div>
              <div className="font-bold text-sm">neighbours</div>
            </div>
          </div>

          {/* Verified */}
          <div className="col-span-1 lg:col-span-3 tile-butter border-2 border-[#1A1A1A] rounded-[1.75rem] p-5 flex flex-col justify-between">
            <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            <div>
              <div className="font-display font-extrabold text-3xl sm:text-4xl leading-none">100%</div>
              <div className="font-bold text-sm">verified handoffs</div>
            </div>
          </div>

          {/* Earn tile */}
          <button
            type="button"
            onClick={onOpenDropGear}
            className="col-span-2 lg:col-span-5 text-left tile-lilac border-2 border-[#1A1A1A] rounded-[1.75rem] p-5 sm:p-6 flex items-center gap-5 lift cursor-pointer"
          >
            <span className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-pastel-cream border-2 border-[#1A1A1A] rounded-[50%_40%_55%_45%] grid place-items-center">
              <Wallet className="w-10 h-10" aria-hidden="true" />
            </span>
            <span className="flex flex-col gap-1">
              <span className="eyebrow">Earn by lending</span>
              <span className="font-display font-extrabold text-2xl sm:text-3xl leading-none">Got idle gear?</span>
              <span className="font-medium">List it in a minute and let neighbours rent it.</span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
