import React, { useState } from 'react';
import { 
  Home as HomeIcon,
  Compass, 
  Target, 
  Plus, 
  Calendar, 
  MessageSquare, 
  Bell,
  Sparkles, 
  X, 
  LogIn,
  Users
} from 'lucide-react';
import { useAuth } from '../lib/authContext';
import type { TabType } from '../App';

interface MobileBottomNavProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenDropGear: () => void;
  onOpenDropWish: () => void;
  onOpenChat: () => void;
  onOpenAuth: () => void;
  onOpenHowItWorks?: () => void;
  unreadMessagesCount?: number;
  unreadNotificationsCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  onOpenDropGear,
  onOpenDropWish,
  onOpenChat,
  onOpenAuth,
  onOpenHowItWorks,
  unreadMessagesCount,
  unreadNotificationsCount,
}) => {
  const { isAuthenticated } = useAuth();
  const [showPostSheet, setShowPostSheet] = useState(false);

  return (
    <>
      {/* Post Action Sheet on Mobile (Only visible when user taps the + button) */}
      {showPostSheet && isAuthenticated && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-150">
          <div 
            className="fixed inset-0" 
            onClick={() => setShowPostSheet(false)} 
          />
          <div className="relative bg-surface border-t-2 border-x-2 border-[#1A1A1A] rounded-t-[2rem] p-5 shadow-2xl space-y-3 z-10 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-2 border-b-2 border-divider">
              <span className="text-xs font-black uppercase text-ink tracking-wider font-display">
                Create on Rentu⁺
              </span>
              <button
                onClick={() => setShowPostSheet(false)}
                className="p-1 rounded-full hover:bg-canvas text-ink-secondary hover:text-ink cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                onClick={() => {
                  setShowPostSheet(false);
                  onOpenDropGear();
                }}
                className="w-full text-left p-3.5 rounded-2xl tile-pink border-2 border-[#1A1A1A] shadow-md flex items-center gap-3 press cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#1A1A1A] flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5 text-[#1A1A1A]" />
                </div>
                <div>
                  <div className="font-bold text-sm text-[#1A1A1A]">List Gear for Rent</div>
                  <div className="text-[11px] text-[#1A1A1A]">Monetize cameras, tools, camping equipment</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowPostSheet(false);
                  onOpenDropWish();
                }}
                className="w-full text-left p-3.5 rounded-2xl tile-lilac border-2 border-[#1A1A1A] shadow-md flex items-center gap-3 press cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#1A1A1A] flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-[#1A1A1A]" />
                </div>
                <div>
                  <div className="font-bold text-sm text-[#1A1A1A]">Post a Request</div>
                  <div className="text-[11px] text-[#1A1A1A]">Ask neighbors for gear you need to borrow</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Fixed Bottom Navigation Bar */}
      <nav 
        aria-label="Mobile navigation"
        className="lg:hidden fixed left-3 right-3 z-40 bg-[#1A1A1A] border-2 border-[#1A1A1A] rounded-[1.6rem] px-2 py-2 flex items-center justify-around shadow-[4px_4px_0_0_#FF8FB8]" style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        {/* Tab 1: Home */}
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold rounded-2xl transition-all cursor-pointer ${
            activeTab === 'home' ? 'tile-pink rounded-2xl' : 'text-[#FFF8EF] hover:text-pastel-butter'
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span>Home</span>
        </button>

        {/* Tab 2: Marketplace (Items & Requests) */}
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold rounded-2xl transition-all cursor-pointer ${
            activeTab === 'explore' || activeTab === 'requests' ? 'tile-pink rounded-2xl' : 'text-[#FFF8EF] hover:text-pastel-butter'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Market</span>
        </button>

        {/* LOGGED IN: Show Center Post Button + Messages */}
        {isAuthenticated ? (
          <>
            {/* Center Action: Floating + Post button (ONLY VISIBLE AFTER LOGIN) */}
            <button
              onClick={() => setShowPostSheet(!showPostSheet)}
              className="w-12 h-12 rounded-2xl tile-butter border-2 border-[#FFF8EF] flex items-center justify-center cursor-pointer press"
              title="Post gear or request"
              aria-label="Create listing or request"
            >
              <Plus className="w-6 h-6 stroke-[3]" />
            </button>

            {/* Tab 4: Messages */}
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold transition-all cursor-pointer relative ${
                activeTab === 'messages' ? 'tile-pink rounded-2xl' : 'text-[#FFF8EF] hover:text-pastel-butter'
              }`}
            >
              <div className="relative">
                <MessageSquare className="w-5 h-5" />
                {Boolean(unreadMessagesCount && unreadMessagesCount > 0) && (
                  <span className="absolute -top-1 -right-2 min-w-[15px] h-3.5 px-1 rounded-full bg-pastel-rose border border-[#1A1A1A] text-[9px] font-black text-[#1A1A1A] flex items-center justify-center leading-none shadow-sm animate-in zoom-in-75 duration-200">
                    {(unreadMessagesCount ?? 0) > 9 ? '9+' : unreadMessagesCount}
                  </span>
                )}
              </div>
              <span>Chat</span>
            </button>

            {/* Tab 5: Notifications */}
            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex flex-col items-center gap-1 py-1 px-1.5 text-[9.5px] font-bold rounded-2xl transition-all cursor-pointer relative ${
                activeTab === 'notifications' ? 'tile-pink rounded-2xl' : 'text-[#FFF8EF] hover:text-pastel-butter'
              }`}
              title="Notifications"
            >
              <div className="relative">
                <Bell className="w-5 h-5" />
                {Boolean(unreadNotificationsCount && unreadNotificationsCount > 0) && (
                  <span className="absolute -top-1 -right-2 min-w-[15px] h-3.5 px-1 rounded-full bg-pastel-rose border border-[#1A1A1A] text-[9px] font-black text-[#1A1A1A] flex items-center justify-center leading-none shadow-sm animate-in zoom-in-75 duration-200">
                    {(unreadNotificationsCount ?? 0) > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </div>
              <span className="tracking-tight">Notifications</span>
            </button>
          </>
        ) : (
          /* LOGGED OUT: No post button, show How it Works and Log In */
          <>
            {/* Tab 3: Community */}
            <button
              onClick={() => setActiveTab('community')}
              className={`flex flex-col items-center gap-1 py-1 px-2 text-[10px] font-bold rounded-2xl transition-all cursor-pointer ${
                activeTab === 'community' ? 'tile-pink rounded-2xl' : 'text-[#FFF8EF] hover:text-pastel-butter'
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Community</span>
            </button>

            {/* Tab 4: Sign In */}
            <button
              onClick={onOpenAuth}
              className="flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-bold tile-pink transition-all cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              <span>Sign In</span>
            </button>
          </>
        )}
      </nav>
    </>
  );
};
