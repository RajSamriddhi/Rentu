import React, { useState } from 'react';
import { Heart, Star, Check, Package, MapPin, Clock, AlertCircle } from 'lucide-react';
import { Item } from '../lib/types';
import { useAuth } from '../lib/authContext';
import { getReachDistance } from '../lib/distance';
import { formatCleanTitle } from '../lib/formatters';
import { isItemFavorited, toggleItemFavorite } from '../lib/favorites';

interface ItemCardProps {
  item: Item;
  onClick: () => void;
  onQuickSnag?: (item: Item) => void;
  onOpenUserProfile?: (userId: string) => void;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onClick, onOpenUserProfile }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(() => isItemFavorited(item.id));
  const [imageError, setImageError] = useState(false);

  React.useEffect(() => {
    setIsLiked(isItemFavorited(item.id));
    const handleSync = () => {
      setIsLiked(isItemFavorited(item.id));
    };
    window.addEventListener('rentu_favorites_updated', handleSync);
    return () => window.removeEventListener('rentu_favorites_updated', handleSync);
  }, [item.id]);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleItemFavorite(item.id);
  };

  const images = Array.isArray(item.image_urls) ? item.image_urls.filter(Boolean) : [];
  const hasImage = images.length > 0 && Boolean(images[0]);
  const primaryImage = images[0] || '';

  const reachDistanceText = getReachDistance(item, user);

  // Stable pastel tint per item so the grid feels varied but not random on re-render
  const TINTS = ['#FFC8DD', '#CDB4FF', '#FFE58A', '#B8F2D0', '#A8D8FF', '#FFCBA4'];
  const tint = TINTS[Array.from(String(item.id || item.title || '')).reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];

  return (
    <div
      onClick={onClick}
      className="group relative bg-surface border-2 border-[#1A1A1A] dark:border-divider rounded-[1.6rem] p-2.5 shadow-md hover:shadow-lg lift cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Photo Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.1rem] border-2 border-[#1A1A1A]" style={{ background: tint }}>
          {hasImage && !imageError ? (
            <img
              src={primaryImage}
              alt={item.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full grid place-items-center"><Package className="w-12 h-12 text-[#1A1A1A]" strokeWidth={1.4} aria-hidden="true" /></div>
          )}

          {/* Floating Favorite Heart Icon */}
          <button
            type="button"
            onClick={toggleFavorite}
            className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white border-2 border-[#1A1A1A] flex items-center justify-center shadow-sm press z-10"
            aria-label={isLiked ? 'Remove from favorites' : 'Save to favorites'}
            aria-pressed={isLiked}
            title="Save to favorites"
          >
            <Heart
              className={`w-[18px] h-[18px] transition-colors ${isLiked ? 'fill-[#FF5C9A] text-[#1A1A1A]' : 'text-[#1A1A1A]'
                }`}
            />
          </button>

          {/* Approval Status Overlay for owner preview */}
          {item.approval_status === 'PENDING' && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500/95 text-slate-950 font-black text-[10px] tracking-wide shadow-sm flex items-center gap-1 backdrop-blur-xs z-10">
              <Clock className="w-3 h-3 text-slate-950" />
              <span>Approval Pending</span>
            </div>
          )}
          {item.approval_status === 'REJECTED' && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-rose-500/95 text-white font-black text-[10px] tracking-wide shadow-sm flex items-center gap-1 backdrop-blur-xs z-10">
              <AlertCircle className="w-3 h-3 text-white" />
              <span>Rejected</span>
            </div>
          )}
        </div>

        {/* Content Info matching Screen 2 */}
        <div className="mt-2.5 px-0.5">
          <h4 className="font-display font-bold text-ink text-base sm:text-lg leading-tight line-clamp-1">
            {formatCleanTitle(item.title)}
          </h4>

          <div className="mt-1 flex items-center justify-between gap-1 flex-wrap">
            {item.available_for_borrowing || Number(item.price_per_day) <= 0 ? (
              <div className="flex items-baseline gap-1">
                <span className="text-xs font-extrabold uppercase tracking-wider bg-[#1A1A1A] text-pastel-butter rounded-full px-2 py-0.5 -rotate-3 inline-block">
                  Free
                </span>
                <span className="text-[11px] text-ink-secondary font-medium">to borrow</span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-ink font-display">
                  ₹{Number(item.price_per_day)}
                </span>
                <span className="text-[11px] text-ink-secondary font-medium">/ day</span>
              </div>
            )}

            {item.available_for_borrowing && Number(item.price_per_day) > 0 && (
              <span className="text-[10px] font-extrabold text-[#1A1A1A] tile-mint px-2 py-0.5 rounded-full border-2 border-[#1A1A1A]">
                Free Borrowing
              </span>
            )}
          </div>

          {/* Rating & Reach Proximity */}
          <div className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary">
            {Number(item.owner_rating) > 0 && (item.owner_reviews_count === undefined || Number(item.owner_reviews_count) > 0) ? (
              <>
                <div className="flex items-center gap-1 font-semibold text-ink">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                  <span>{Number(item.owner_rating).toFixed(1)}</span>
                </div>
                {reachDistanceText && <span className="text-zinc-300 dark:text-zinc-700">•</span>}
              </>
            ) : null}
            {reachDistanceText && (
              <span className="text-ink-secondary font-medium truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-brand shrink-0" />
                <span>{reachDistanceText}</span>
              </span>
            )}
          </div>

          {/* Owner info row with clickable avatar */}
          <div className="mt-3 pt-2.5 border-t-2 border-dashed border-divider flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenUserProfile && (item.owner_username || item.owner_id)) {
                  onOpenUserProfile(item.owner_username || item.owner_id);
                }
              }}
              className="flex items-center gap-1.5 hover:text-brand transition-colors cursor-pointer text-left truncate group/owner"
              title={`View ${item.owner_name || 'owner'}'s profile`}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 border-2 border-[#1A1A1A]" style={{ background: tint }}>
                <img
                  src={item.owner_avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(item.owner_name || item.owner_id || 'user')}`}
                  alt={item.owner_name || 'Owner'}
                  className="w-full h-full object-cover group-hover/owner:scale-110 transition-transform"
                />
              </div>
              <span className="text-[11px] font-bold text-ink-secondary group-hover/owner:text-brand truncate">
                {item.owner_name || 'Neighbor'}
              </span>
            </button>

            {item.status === 'RENTED' || (item as any).is_currently_booked ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tile-butter border-2 border-[#1A1A1A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]" /> Currently rented
              </span>
            ) : item.status === 'UNAVAILABLE' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface text-ink-secondary border-2 border-divider">
                Unavailable
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tile-mint border-2 border-[#1A1A1A]">
                <Check className="w-2.5 h-2.5 stroke-[2.5]" /> Available
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
