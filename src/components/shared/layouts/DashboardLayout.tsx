'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { mainNavigation, secondaryNavigation } from '@/config/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/providers/AuthProvider';
import { 
  Menu,

  Search,
  LogOut,
  User,
  Sliders,

  Crown, 
  Settings, 
  HelpCircle, 
  Calendar,
  X,
  Home,
  Heart,
  MessageCircle,
  Sparkles
} from 'lucide-react';



import { NotificationDropdown } from '@/features/notifications/components/dropdown/NotificationDropdown';
import { useSubscriptionStore } from '@/features/subscription/store/useSubscriptionStore';
import { useSyncSubscriptionTier } from '@/features/subscription/hooks/useSyncSubscriptionTier';

import { PremiumUpgradeModal } from '@/components/shared/PremiumUpgradeModal';
import { useOnboardingStore } from '@/features/onboarding/store/useOnboardingStore';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Keeps `tier` synced with the real GET /subscriptions/me entitlement — replaces the old local demo toggle (Stage 12).
  useSyncSubscriptionTier();
  const { tier } = useSubscriptionStore();

  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  // ── Onboarding Route Guard ──
  // Redirects authenticated users who have not completed onboarding to /onboarding.
  // NOTE: This is FRONTEND-ONLY scaffolding using localStorage via useOnboardingStore.
  // In production, replace `onboardingStatus` with the backend profile/onboarding API response.
  // Do NOT call logout() here — the auth session must remain intact.
  const { onboardingStatus } = useOnboardingStore();

  useEffect(() => {
    if (!user) return; // Not authenticated — middleware handles the redirect
    if (onboardingStatus !== 'COMPLETED') {
      router.replace('/onboarding');
    }
  }, [user, onboardingStatus, router]);

  // Navigation states
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // DOM Refs for accessibility and closing click-away
  const profileRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const avatarUrl = user?.avatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150";

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
    setIsCommandPaletteOpen(false);
  };

  // Dynamic search placeholder
  const getSearchPlaceholder = () => {
    if (pathname.startsWith('/home') || pathname === '/') return "Search members...";
    if (pathname.startsWith('/matches')) return "Search by profession, city or interests...";
    if (pathname.startsWith('/messages')) return "Search conversations...";
    if (pathname.startsWith('/events')) return "Search events...";
    if (pathname.startsWith('/settings')) return "Search settings...";
    return "Search premium matches...";
  };





  // Listen for Ctrl+K / Cmd+K global shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        setIsProfileDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  // Autofocus input in command palette when opened
  useEffect(() => {
    if (isCommandPaletteOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isCommandPaletteOpen]);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
      if (isCommandPaletteOpen && paletteRef.current && !paletteRef.current.contains(event.target as Node)) {
        setIsCommandPaletteOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCommandPaletteOpen]);

  // Command palette quick links
  const commandPaletteLinks = [
    { label: 'Explore New Matches', href: '/matches', icon: Heart, category: 'navigation' },
    { label: 'Matrimonial Messages & Chats', href: '/messages', icon: MessageCircle, category: 'navigation' },
    { label: 'Islamic Matrimonial Workshops', href: '/events', icon: Calendar, category: 'navigation' },
    { label: 'Partner Preferences', href: '/preferences', icon: Sliders, category: 'preferences' },
    { label: 'Privacy & Photo Visibility', href: '/settings', icon: Settings, category: 'settings' },
    { label: 'Help Desk / Verification Articles', href: '/help', icon: HelpCircle, category: 'support' },
  ];

  const filteredLinks = commandPaletteLinks.filter(link => 
    link.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[#FCF9F7]">
      {/* 1. PERSISTENT SIDEBAR FOR DESKTOP & LAPTOP */}
      <aside className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-40 border-r border-border/40 bg-white shadow-xs">
        <div className="flex flex-col h-full bg-white relative">
          
          {/* Logo with clean top spacing */}
          <div className="pt-6 pb-4 px-6 flex items-center">
            <span className="font-heading text-[24px] font-black tracking-tight text-primary">DFX Nikah</span>
          </div>

          <div className="flex-grow py-2 space-y-4 overflow-y-auto px-4 scrollbar-thin">
            <div className="space-y-1">
              {mainNavigation.map((item) => {
                const isActive = pathname === item.href || (item.href === '/home' && pathname === '/');
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                      isActive
                        ? 'bg-[#FCF9F7] text-primary font-black shadow-[0_4px_12px_-2px_rgba(235,90,100,0.15)] border border-primary/5'
                        : 'text-muted-foreground hover:bg-[#FCF9F7]/50 hover:text-foreground hover:translate-x-1',
                      'group flex items-center px-4 py-2.5 text-sm font-semibold rounded-2xl transition-all duration-200'
                    )}
                  >
                    <item.icon
                      className={cn(
                        isActive ? 'text-primary scale-105' : 'text-muted-foreground group-hover:text-foreground group-hover:scale-110',
                        'mr-3 flex-shrink-0 h-[20px] w-[20px] transition-all'
                      )}
                    />
                    {item.title}
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border/10">
              <h3 className="px-4 text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-2">
                Account & Settings
              </h3>
              <div className="space-y-1">
                {secondaryNavigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={handleLinkClick}
                      className={cn(
                        isActive
                          ? 'bg-[#FCF9F7] text-primary font-black shadow-[0_4px_12px_-2px_rgba(235,90,100,0.15)] border border-primary/5'
                          : 'text-muted-foreground hover:bg-[#FCF9F7]/50 hover:text-foreground hover:translate-x-1',
                        'group flex items-center px-4 py-2.5 text-sm font-semibold rounded-2xl transition-all duration-200'
                      )}
                    >
                      <item.icon
                        className={cn(
                          isActive ? 'text-primary scale-105' : 'text-muted-foreground group-hover:text-foreground group-hover:scale-110',
                          'mr-3 flex-shrink-0 h-[20px] w-[20px] transition-all'
                        )}
                      />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer with Logout */}
          <div className="border-t border-border/20 p-3 bg-muted/5">
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-2xl transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-destructive/20"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 md:pl-72 flex flex-col min-h-screen w-full">
        
        {/* PREMIUM GLOBAL HEADER (Single clean row, Muzz / Stripe inspired) */}
        <header className="sticky top-0 z-50 flex h-14 md:h-16 shrink-0 items-center justify-between border-b border-border/30 bg-white/80 backdrop-blur-md px-6 md:px-8">
          
          {/* Mobile menu trigger + Greeting */}
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMobileMenuOpen(true)} 
              className="md:hidden hover:bg-muted/50 rounded-full h-9 w-9 shrink-0"
              aria-label="Open navigation sidebar"
            >
              <Menu className="h-5 w-5 text-foreground" />
            </Button>

            <div className="flex flex-col justify-center select-none">
              <span className="text-muted-foreground font-semibold text-[9px] tracking-wide block uppercase leading-none">Welcome Back</span>
              <h2 className="font-heading font-bold text-sm text-foreground tracking-tight leading-none mt-0.5">
                {user?.name || 'Ayesha Rahman'}
              </h2>
            </div>
          </div>

          {/* Context-aware Search input triggering global Command Palette */}
          <div 
            onClick={() => setIsCommandPaletteOpen(true)}
            className="relative w-72 lg:w-96 hidden md:block cursor-pointer"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/80" />
            <input 
              readOnly
              placeholder={getSearchPlaceholder()} 
              className="pl-11 pr-10 bg-[#FCF9F7] border border-border/30 hover:border-border/60 cursor-pointer focus:outline-none h-9 rounded-full text-xs w-full transition-all"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[9px] font-bold text-muted-foreground/60 bg-white border border-border/35 px-1.5 py-0.5 rounded-md shadow-xs">
              <span>Ctrl</span><span>K</span>
            </div>
          </div>
          {/* Right utility menu items */}
          <div className="flex items-center gap-2">
            {/* Real subscription tier badge — read-only, sourced from GET /subscriptions/me (Stage 12; was a local demo toggle before). */}
            <div
              title={tier === 'GOLD' ? 'Active premium membership' : 'Free plan'}
              className={cn(
                "px-3 py-1 rounded-full text-[11px] font-black transition-all border flex items-center gap-1.5 select-none shrink-0",
                tier === 'GOLD'
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-700"
                  : "bg-muted/50 border-border/60 text-muted-foreground"
              )}
            >
              <Crown className={cn("h-3.5 w-3.5", tier === 'GOLD' ? "text-amber-500 fill-current" : "text-muted-foreground")} />
              <span>{tier === 'GOLD' ? 'Premium Active' : 'Free Plan'}</span>
            </div>

            {/* Premium CTA Button */}
            <Link href="/premium" className="hidden lg:block">
              <Button className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-[1.03] active:scale-95 text-black font-heading text-xs font-black tracking-wide rounded-full px-4 py-2 h-8 shadow-xs border-0 transition-all">
                <Sparkles className="h-3.5 w-3.5 mr-1.5 fill-current" />
                Upgrade to Gold
              </Button>
            </Link>
            <Link href="/events" aria-label="Upcoming Events">
              <Button variant="ghost" size="icon" className="hover:bg-muted/50 rounded-full h-9 w-9 text-muted-foreground shrink-0 relative">
                <Calendar className="h-5 w-5" />
              </Button>
            </Link>

            {/* Grouped Notifications Dropdown */}
            <NotificationDropdown />

            <div className="h-5 w-px bg-border/40 hidden md:block mx-1" />
            
            {/* Redesigned Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/20 rounded-full"
                aria-haspopup="true"
                aria-expanded={isProfileDropdownOpen}
              >
                <Avatar className="h-8 w-8 border border-primary/10">
                  <AvatarImage src={avatarUrl} alt="User avatar" className="object-cover" />
                  <AvatarFallback>{user?.name?.[0] || 'A'}</AvatarFallback>
                </Avatar>
                <span className="text-xs font-bold text-foreground hidden lg:inline-block">
                  {user?.name || 'Ayesha Rahman'}
                </span>
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-border/40 rounded-[24px] shadow-lg py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-border/20 mb-1.5">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Logged in as</span>
                    <span className="text-xs font-bold text-foreground truncate block">{user?.email || 'ayesha.rahman@example.com'}</span>
                  </div>
                  <Link href="/profile" onClick={() => setIsProfileDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-[#FCF9F7] transition-colors">
                    <User className="h-4 w-4 text-muted-foreground" />
                    My Profile
                  </Link>
                  <Link href="/preferences" onClick={() => setIsProfileDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-[#FCF9F7] transition-colors">
                    <Sliders className="h-4 w-4 text-muted-foreground" />
                    Preferences
                  </Link>
                  <Link href="/premium" onClick={() => setIsProfileDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-[#FCF9F7] transition-colors">
                    <Crown className="h-4 w-4 text-amber-500 fill-current" />
                    Premium Upgrade
                  </Link>
                  <Link href="/settings" onClick={() => setIsProfileDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-[#FCF9F7] transition-colors">
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    Settings
                  </Link>
                  <Link href="/help" onClick={() => setIsProfileDropdownOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-[#FCF9F7] transition-colors">
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    Help Center
                  </Link>
                  <div className="h-px bg-border/20 my-1.5" />
                  <button 
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-destructive hover:bg-destructive/5 transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 3. MAIN PAGE CONTENT WRAPPER */}
        <main className="flex-grow p-4 md:px-8 md:pt-4 md:pb-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* 4. BOTTOM NAVIGATION FOR MOBILE DEVICES */}
      <nav className="fixed bottom-0 left-0 right-0 z-45 h-16 bg-white border-t border-border/30 flex items-center justify-around md:hidden shadow-md">
        <Link 
          href="/home" 
          className={cn(
            "flex flex-col items-center justify-center w-12 h-full text-[10px] font-bold gap-0.5",
            pathname === '/home' || pathname === '/' ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <Home className="h-5 w-5" />
          <span>Home</span>
        </Link>
        <Link 
          href="/matches" 
          className={cn(
            "flex flex-col items-center justify-center w-12 h-full text-[10px] font-bold gap-0.5",
            pathname === '/matches' ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <Heart className="h-5 w-5" />
          <span>Matches</span>
        </Link>
        <Link 
          href="/messages" 
          className={cn(
            "flex flex-col items-center justify-center w-12 h-full text-[10px] font-bold gap-0.5",
            pathname === '/messages' || pathname === '/chat' ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <MessageCircle className="h-5 w-5" />
          <span>Messages</span>
        </Link>
        <Link 
          href="/preferences" 
          className={cn(
            "flex flex-col items-center justify-center w-12 h-full text-[10px] font-bold gap-0.5",
            pathname === '/preferences' ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <Sliders className="h-5 w-5" />
          <span>Filters</span>
        </Link>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center w-12 h-full text-[10px] font-bold gap-0.5 text-muted-foreground"
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* 5. TABLET / MOBILE COLLAPSIBLE DRAWER OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          
          {/* Drawer sheet container */}
          <div 
            className="relative flex w-full max-w-xs flex-1 flex-col bg-white pt-5 pb-4 shadow-xl z-50 animate-in slide-in-from-left duration-250"
            role="dialog"
            aria-modal="true"
          >
            {/* Close button inside drawer */}
            <div className="absolute top-4 right-4">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="h-5 w-5 text-foreground" />
              </Button>
            </div>

            {/* Sidebar content in drawer */}
            <div className="flex flex-col h-full bg-white mt-10">
              <div className="px-6 py-4 flex items-center">
                <span className="font-heading text-xl font-bold tracking-tight text-primary">DFX Nikah</span>
              </div>
              <div className="flex-1 py-4 space-y-6 overflow-y-auto px-4">
                <div className="space-y-1.5">
                  {mainNavigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          isActive ? 'bg-primary/5 text-primary font-bold' : 'text-muted-foreground',
                          'flex items-center px-4 py-3 text-sm font-semibold rounded-2xl'
                        )}
                      >
                        <item.icon className="mr-3.5 h-5 w-5" />
                        {item.title}
                      </Link>
                    );
                  })}
                </div>
                <div className="pt-4 border-t border-border/20">
                  <h3 className="px-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Account & Settings</h3>
                  <div className="space-y-1.5">
                    {secondaryNavigation.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            isActive ? 'bg-primary/5 text-primary font-bold' : 'text-muted-foreground',
                            'flex items-center px-4 py-3 text-sm font-semibold rounded-2xl'
                          )}
                        >
                          <item.icon className="mr-3.5 h-5 w-5" />
                          {item.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-border/20">
                <button 
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-2xl"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. ACCESSIBILITY-VERIFIED GLOBAL COMMAND PALETTE MODAL (Ctrl + K) */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 sm:px-6">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsCommandPaletteOpen(false)} 
          />

          {/* Modal box */}
          <div 
            ref={paletteRef}
            className="relative w-full max-w-lg bg-white rounded-[32px] border border-border/30 shadow-2xl overflow-hidden flex flex-col z-50 animate-in fade-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Search Input Box */}
            <div className="p-5 border-b border-border/20 flex items-center gap-3 bg-muted/5">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input 
                ref={searchInputRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Type a path or keyword to search DFX Nikah..."
                className="flex-1 bg-transparent border-transparent text-sm focus:outline-none placeholder-muted-foreground/60 w-full"
              />
              <button 
                onClick={() => setIsCommandPaletteOpen(false)}
                className="text-[10px] font-bold text-muted-foreground hover:text-foreground bg-muted border border-border/30 px-2.5 py-1 rounded-md"
              >
                ESC
              </button>
            </div>

            {/* Quick list links */}
            <div className="max-h-[300px] overflow-y-auto p-4 space-y-4">
              <div className="space-y-1">
                <span className="px-3 text-[10px] font-extrabold text-muted-foreground uppercase tracking-wider block mb-2">Matrimonial Shortcuts</span>
                {filteredLinks.length > 0 ? (
                  filteredLinks.map((link, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setIsCommandPaletteOpen(false);
                        router.push(link.href);
                      }}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#FCF9F7] text-left text-xs font-bold text-foreground transition-colors group outline-none focus-visible:bg-[#FCF9F7]"
                    >
                      <div className="flex items-center gap-3">
                        <link.icon className="h-4.5 w-4.5 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span>{link.label}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">Jump to &rarr;</span>
                    </button>
                  ))
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-xs font-medium">
                    No results found matching &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>
            </div>
            
          </div>
        </div>
      )}

      {/* Global Subscription Access Modal */}
      <PremiumUpgradeModal />
    </div>
  );
}

