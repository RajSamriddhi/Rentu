import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Package, 
  Sparkles, 
  Search, 
  ArrowRight, 
  Loader2,
  BookmarkCheck,
  Compass
} from 'lucide-react';
import { Item, CommunityRequest } from '../lib/types';
import { api } from '../lib/api';
import { useAuth } from '../lib/authContext';
import { ItemCard } from './ItemCard';
import { RequestCard } from './RequestCard';
import { getFavoriteItemIds, getFavoriteRequestIds } from '../lib/favorites';

interface SavedItemsViewProps {
  onSelectItem: (item: Item) => void;
  onSelectRequest?: (request: CommunityRequest) => void;
  onClaimRequest?: (request: CommunityRequest) => void;
  onOpenUserProfile?: (userId: string) => void;
  onExploreMarketplace?: () => void;
  onExploreRequests?: () => void;
  onOpenAuth?: () => void;
}

export const SavedItemsView: React.FC<SavedItemsViewProps> = ({
  onSelectItem,
  onSelectRequest,
  onClaimRequest,
  onOpenUserProfile,
  onExploreMarketplace,
  onExploreRequests,
  onOpenAuth,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'all' | 'items' | 'requests'>('all');
  const [savedItems, setSavedItems] = useState<Item[]>([]);
  const [savedRequests, setSavedRequests] = useState<CommunityRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSavedData = async () => {
    setIsLoading(true);
    try {
      const localItemIds = getFavoriteItemIds();
      const localRequestIds = getFavoriteRequestIds();

      // If user is authenticated, query backend favorites
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.getFavorites();
          if (res) {
            setSavedItems(Array.isArray(res.items) ? res.items : []);
            setSavedRequests(Array.isArray(res.requests) ? res.requests : []);
            setIsLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Could not fetch backend favorites, falling back to local item ids:', e);
        }
      }

      // Fallback: Fetch items & requests matching local IDs
      const fetchedItems: Item[] = [];
      const fetchedRequests: CommunityRequest[] = [];

      if (localItemIds.length > 0) {
        const itemsRes = await api.getItems({ status: 'ALL' }).catch(() => []);
        if (Array.isArray(itemsRes)) {
          const matched = itemsRes.filter((it: Item) => localItemIds.includes(it.id));
          fetchedItems.push(...matched);
        }
      }

      if (localRequestIds.length > 0) {
        const reqsRes = await api.getRequests({ status: 'ALL' }).catch(() => []);
        if (Array.isArray(reqsRes)) {
          const matched = reqsRes.filter((r: CommunityRequest) => localRequestIds.includes(r.id));
          fetchedRequests.push(...matched);
        }
      }

      setSavedItems(fetchedItems);
      setSavedRequests(fetchedRequests);
    } catch (err) {
      console.error('Failed to load saved items:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSavedData();

    const handleSync = () => {
      // Re-filter or reload
      const localItemIds = getFavoriteItemIds();
      const localRequestIds = getFavoriteRequestIds();
      setSavedItems(prev => prev.filter(i => localItemIds.includes(i.id)));
      setSavedRequests(prev => prev.filter(r => localRequestIds.includes(r.id)));
    };

    window.addEventListener('rentu_favorites_updated', handleSync);
    return () => window.removeEventListener('rentu_favorites_updated', handleSync);
  }, [user?.id]);

  // Filter by search query
  const filteredItems = savedItems.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.locality?.toLowerCase().includes(q)
    );
  });

  const filteredRequests = savedRequests.filter(req => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      req.item_name?.toLowerCase().includes(q) ||
      req.description?.toLowerCase().includes(q) ||
      req.category?.toLowerCase().includes(q) ||
      req.locality?.toLowerCase().includes(q)
    );
  });

  const totalSavedCount = savedItems.length + savedRequests.length;

  const tabs: { key: 'all' | 'items' | 'requests'; label: string; count: number; icon: React.ElementType; tile: string }[] = [
    { key: 'all', label: 'All saved', count: totalSavedCount, icon: BookmarkCheck, tile: 'bg-pastel-sky' },
    { key: 'items', label: 'Gear', count: savedItems.length, icon: Package, tile: 'bg-pastel-mint' },
    { key: 'requests', label: 'Wishes', count: savedRequests.length, icon: Sparkles, tile: 'bg-pastel-lilac' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 animate-in fade-in duration-150">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-6 border-b-2 border-divider">
        <div>
          <span className="eyebrow text-ink">05 / Saved</span>
          <h1 className="mt-1.5 text-5xl sm:text-6xl font-extrabold text-ink tracking-tight leading-[0.95] font-display">
            Things you love.
          </h1>
          <p className="text-base text-ink-secondary mt-3">
            Gear and wishes you've hearted to rent, borrow or help with later.
          </p>
        </div>
        <div className="flex items-center gap-3 sm:flex-col sm:items-end">
          <span className="inline-flex items-center gap-2 tile-pink border-2 border-[#1A1A1A] rounded-full px-4 py-2 font-display font-extrabold text-lg rotate-2 shadow-[3px_3px_0_0_var(--shadow-ink)]">
            <Heart className="w-5 h-5 fill-current text-brand" />
            {totalSavedCount} saved
          </span>
          {totalSavedCount > 0 && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your saved gear…"
                className="field w-full !pl-10 text-sm font-medium"
              />
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2.5 mt-6 overflow-x-auto scrollbar-none pb-2">
        {tabs.map(({ key, label, count, icon: Icon, tile }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full border-2 font-bold text-sm whitespace-nowrap cursor-pointer transition-colors shadow-[3px_3px_0_0_var(--shadow-ink)] ${
                active
                  ? `${tile} text-[#1A1A1A] border-[#1A1A1A]`
                  : 'bg-surface text-ink border-[#1A1A1A] dark:border-divider hover:bg-canvas'
              }`}
            >
              <span className={`w-7 h-7 rounded-full ${active ? 'bg-white' : tile} text-[#1A1A1A] border-2 border-[#1A1A1A] grid place-items-center`}>
                <Icon className="w-3.5 h-3.5" />
              </span>
              {label}
              <span className={`min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-black grid place-items-center ${active ? 'bg-white/70 text-[#1A1A1A]' : 'bg-canvas'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="mt-8">
        {isLoading ? (
          <div className="py-24 text-center text-sm text-ink-secondary flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-brand animate-spin" />
            <span className="font-bold">Loading your saved gear & wishes…</span>
          </div>
        ) : totalSavedCount === 0 ? (
          /* Empty State */
          <div className="relative overflow-hidden tile-pink border-2 border-[#1A1A1A] rounded-[2rem_2rem_2rem_5rem] px-6 sm:px-12 py-10 sm:py-12 grid md:grid-cols-2 gap-10 items-center">
            <svg viewBox="0 0 24 24" className="absolute right-8 top-8 w-10 h-10 rotate-12" aria-hidden="true">
              <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="#1A1A1A" />
            </svg>

            <div className="relative text-[#1A1A1A]">
              <span className="eyebrow inline-flex bg-pastel-cream border-2 border-[#1A1A1A] rounded-full px-3 py-1.5">Your wishlist</span>
              <h2 className="mt-5 font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[0.95]">
                Nothing saved <span className="inline-block bg-pastel-cream border-2 border-[#1A1A1A] rounded-2xl px-3 -rotate-2">yet.</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed max-w-sm">
                Tap the <Heart className="inline w-4 h-4 -mt-0.5 fill-current text-brand" /> on any item or wish and it lands here, ready when you are.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={onExploreMarketplace} className="btn-ink cursor-pointer">
                  <Compass className="w-4 h-4" /> Explore marketplace
                </button>
                <button
                  type="button"
                  onClick={onExploreRequests}
                  className="press inline-flex items-center gap-2 bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] rounded-2xl px-5 py-3 font-bold shadow-[4px_4px_0_0_#1A1A1A] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" /> Browse wishes
                </button>
              </div>
            </div>

            {/* Illustration: little item cards waiting to be hearted */}
            <div className="relative h-56 sm:h-64 hidden sm:block" aria-hidden="true">
              {[
                { cls: 'left-[6%] top-6 -rotate-6 bg-pastel-mint', heart: false, label: 'Tent' },
                { cls: 'left-[34%] top-0 rotate-3 bg-pastel-sky z-10', heart: true, label: 'Camera' },
                { cls: 'left-[62%] top-10 rotate-6 bg-pastel-butter', heart: false, label: 'Drill' },
              ].map((c) => (
                <div
                  key={c.label}
                  className={`absolute w-36 sm:w-40 bg-white border-2 border-[#1A1A1A] rounded-[1.25rem] p-2.5 shadow-[4px_4px_0_0_#1A1A1A] transition-transform duration-300 hover:-translate-y-2 hover:rotate-0 ${c.cls.split(' ').filter((x) => !x.startsWith('bg-')).join(' ')}`}
                >
                  <div className={`relative h-24 sm:h-28 rounded-xl border-2 border-[#1A1A1A] grid place-items-center ${c.cls.split(' ').find((x) => x.startsWith('bg-'))}`}>
                    <Package className="w-8 h-8 !text-[#1A1A1A]" />
                    <span className={`absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-white border-2 border-[#1A1A1A] grid place-items-center`}>
                      <Heart className={`w-3.5 h-3.5 ${c.heart ? 'fill-brand text-brand' : 'text-[#1A1A1A]'}`} />
                    </span>
                  </div>
                  <p className="mt-2 font-display font-extrabold text-sm text-[#1A1A1A]">{c.label}</p>
                  <div className="mt-1 h-2 w-16 rounded-full bg-[#1A1A1A]/10" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* 1. Gear Items Section */}
            {(activeTab === 'all' || activeTab === 'items') && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-extrabold text-2xl text-ink tracking-tight flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl tile-mint border-2 border-[#1A1A1A] grid place-items-center"><Package className="w-4 h-4" /></span>
                    Saved gear
                    <span className="text-xs font-black bg-surface border-2 border-divider rounded-full px-2.5 py-0.5">{filteredItems.length}</span>
                  </h2>
                </div>

                {filteredItems.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-secondary bg-surface rounded-[1.5rem] border-2 border-dashed border-divider">
                    No gear items match your search.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                    {filteredItems.map(item => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onClick={() => onSelectItem(item)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. Community Requests Section */}
            {(activeTab === 'all' || activeTab === 'requests') && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-extrabold text-2xl text-ink tracking-tight flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl tile-lilac border-2 border-[#1A1A1A] grid place-items-center"><Sparkles className="w-4 h-4" /></span>
                    Saved wishes
                    <span className="text-xs font-black bg-surface border-2 border-divider rounded-full px-2.5 py-0.5">{filteredRequests.length}</span>
                  </h2>
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="p-8 text-center text-sm text-ink-secondary bg-surface rounded-[1.5rem] border-2 border-dashed border-divider">
                    No community wishes match your search.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                    {filteredRequests.map(req => (
                      <RequestCard
                        key={req.id}
                        request={req}
                        onClick={() => {
                          if (onSelectRequest) {
                            onSelectRequest(req);
                          } else if (onClaimRequest) {
                            onClaimRequest(req);
                          }
                        }}
                        onClaim={onClaimRequest}
                        onOpenUserProfile={onOpenUserProfile}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
