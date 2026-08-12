'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { motion } from 'framer-motion';
import { 
  Heart, 
  X, 
  MapPin, 
  Briefcase, 
  CheckCircle2, 
  Crown, 
  ShieldCheck, 
  Star, 
  MessageSquare,
  Sparkles,
  Search,
  BookOpen
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

/* ── SECTION HEADER ── */
export function SectionHeader({ 
  badge, 
  title, 
  description, 
  align = 'left' 
}: { 
  badge?: string; 
  title: string; 
  description?: string; 
  align?: 'left' | 'center';
}) {
  return (
    <div className={`space-y-2 ${align === 'center' ? 'text-center max-w-2xl mx-auto' : ''}`}>
      {badge && (
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-primary/10 text-primary">
          <Sparkles className="h-3 w-3" />
          {badge}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight leading-tight">
        {title}
      </h2>
      {description && (
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

/* ── PROFILE CARD ── */
export function ProfileCard({ 
  photo, 
  name, 
  age, 
  city, 
  profession, 
  sect, 
  isVerified, 
  isPremium 
}: { 
  photo: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  sect: string;
  isVerified?: boolean;
  isPremium?: boolean;
}) {
  return (
    <div className="relative rounded-2xl overflow-hidden bg-muted h-[320px] border border-border/40 group shadow-sm hover:shadow-md transition-all duration-300">
      <Image src={photo} alt={name} fill className="object-cover object-top transition-transform duration-500 group-hover:scale-102" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none" />
      
      <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
        {isPremium && <Badge className="bg-amber-500 text-black font-semibold border-0">Premium</Badge>}
        {isVerified && (
          <Badge className="bg-emerald-500 text-white border-0 flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" /> Verified
          </Badge>
        )}
      </div>

      <div className="absolute bottom-4 left-4 right-4 z-10 text-white">
        <h3 className="text-xl font-heading font-bold flex items-center gap-1.5">
          {name}, {age}
        </h3>
        <p className="text-xs text-white/80 font-medium flex items-center gap-1 mt-1">
          <MapPin className="h-3 w-3" /> {city} • {sect}
        </p>
        <p className="text-[11px] text-white/70 mt-0.5 truncate flex items-center gap-1">
          <Briefcase className="h-3 w-3" /> {profession}
        </p>
      </div>
    </div>
  );
}

/* ── MATCH CARD ── */
export function MatchCard({ 
  profile, 
  onLike, 
  onPass, 
  onView 
}: { 
  profile: {
    id: string;
    name: string;
    age: number;
    location: { city: string; country: string };
    profession: string;
    photos: string[];
    compatibilityScore: number;
    isPremium: boolean;
    isVerified: boolean;
    sect: string;
    religiousPractice?: string;
    education?: string;
  };
  onLike?: (id: string) => void;
  onPass?: (id: string) => void;
  onView?: (id: string) => void;
}) {
  const [isSkipped, setIsSkipped] = React.useState(false);
  const [isLiked, setIsLiked] = React.useState(false);

  if (isSkipped) {
    return null; // Animated card exit
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="group relative cursor-pointer"
      onClick={() => onView?.(profile.id)}
    >
      <Card className="overflow-hidden border border-border/40 bg-white shadow-xs hover:shadow-md transition-all duration-300 rounded-3xl">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <Image 
            src={profile.photos[0] || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80'} 
            alt={profile.name} 
            fill
            className="object-cover object-[center_15%] transition-transform duration-700 group-hover:scale-103" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent pointer-events-none" />
          
          {/* Top Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-1.5">
            {profile.isPremium && (
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-semibold border-0 px-2.5 py-0.5 shadow-sm">
                Premium
              </Badge>
            )}
            {profile.compatibilityScore && (
              <Badge variant="secondary" className="bg-white/15 backdrop-blur-md text-white border border-white/10 font-medium px-2.5 py-0.5">
                {profile.compatibilityScore}% Match
              </Badge>
            )}
          </div>
          
          <div className="absolute top-4 right-4">
            {profile.isVerified && (
              <Badge className="bg-emerald-500 text-white font-medium border-0 px-2.5 py-0.5 flex items-center gap-1 shadow-sm">
                <ShieldCheck className="h-3 w-3" /> Verified
              </Badge>
            )}
          </div>

          {/* Info Overlays */}
          <div className="absolute bottom-0 left-0 w-full p-5 text-white">
            <h3 className="text-xl sm:text-2xl font-bold font-heading flex items-center gap-1.5 drop-shadow-sm">
              {profile.name}, {profile.age}
            </h3>
            
            <div className="flex items-center gap-3 mt-2 text-xs text-white/90">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 opacity-80" /> {profile.location.city}</span>
              <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5 opacity-80" /> {profile.profession}</span>
            </div>

            {/* Compatibility Tags */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="bg-white/10 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-white/5">
                {profile.sect}
              </span>
              {profile.religiousPractice && (
                <span className="bg-white/10 backdrop-blur-sm text-white px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-white/5">
                  {profile.religiousPractice}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions Footer */}
        <div className="p-4 flex gap-2 border-t border-border/30 bg-white">
          <Button 
            variant="outline" 
            className="flex-1 border-border/50 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/20 transition-colors h-10 rounded-full text-xs font-semibold"
            onClick={(e) => {
              e.stopPropagation();
              setIsSkipped(true);
              onPass?.(profile.id);
            }}
          >
            <X className="h-4 w-4 mr-1.5" /> Skip
          </Button>
          <Button 
            variant="default" 
            className={cn(
              "flex-1 transition-all h-10 rounded-full text-xs font-semibold text-white",
              isLiked 
                ? "bg-emerald-600 hover:bg-emerald-700" 
                : "bg-gradient-to-r from-primary to-primary/80 hover:opacity-95 shadow-sm"
            )}
            onClick={(e) => {
              e.stopPropagation();
              setIsLiked(!isLiked);
              onLike?.(profile.id);
            }}
          >
            <Heart className={cn("h-4 w-4 mr-1.5 transition-transform", isLiked && "fill-current scale-110")} />
            {isLiked ? 'Liked' : 'Like'}
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

/* ── METRIC CARD ── */
export function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon 
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string; 
  icon: React.ElementType;
}) {
  return (
    <Card className="bg-white border border-border/40 shadow-sm rounded-3xl hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold font-heading text-foreground tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="h-12 w-12 rounded-2xl bg-[#FCF9F7] flex items-center justify-center text-primary/75 border border-border/20">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

/* ── PREMIUM BANNER ── */
export function PremiumBanner() {
  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-amber-500/10 to-amber-700/10 border border-amber-500/35 overflow-hidden p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm group">
      <div className="absolute -right-16 -bottom-16 h-48 w-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none group-hover:scale-105 transition-transform duration-500" />
      <div className="space-y-2 relative z-10 max-w-xl">
        <Badge className="bg-amber-500 text-black font-semibold border-0 mb-1">Premium Gold Feature</Badge>
        <h3 className="text-xl sm:text-2xl font-heading font-bold text-foreground">See Who Liked Your Profile</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Upgrade to Premium Gold to immediately view the matches who liked your profile and connect without waiting.
        </p>
      </div>
      <Link href="/premium" className="relative z-10 shrink-0">
        <Button className="bg-gradient-to-r from-amber-500 to-amber-400 hover:opacity-95 text-black font-semibold px-6 py-2.5 rounded-full text-xs shadow-sm">
          Unlock Likes
        </Button>
      </Link>
    </div>
  );
}

/* ── UPGRADE CARD ── */
export function UpgradeCard() {
  const benefits = [
    "Unlimited Likes",
    "Read Receipts",
    "Premium Filters",
    "AI Compatibility"
  ];

  return (
    <Card className="bg-gradient-to-br from-amber-500/10 to-amber-700/10 border border-amber-500/30 shadow-xs relative overflow-hidden group rounded-[28px] h-full flex flex-col justify-between">
      <div className="absolute -right-8 -bottom-8 h-28 w-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-0 right-0 p-4">
        <Star className="h-10 w-10 text-amber-500/20 group-hover:scale-105 transition-transform duration-500" />
      </div>
      <CardContent className="p-6 relative z-10 space-y-4 flex-1">
        <Badge className="bg-gradient-to-r from-amber-500 to-amber-400 text-black border-0 font-bold uppercase tracking-wider text-[9px] px-2.5 py-0.5 rounded-full">
          Gold Benefits
        </Badge>
        <div className="space-y-1">
          <h3 className="font-heading font-black text-base text-foreground">Upgrade to Gold</h3>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Accelerate your search with luxury features:
          </p>
        </div>
        
        <ul className="space-y-2.5 pt-1">
          {benefits.map((benefit, idx) => (
            <li key={idx} className="flex items-center gap-2 text-xs font-bold text-foreground">
              <span className="text-amber-500 text-sm font-black">✓</span>
              {benefit}
            </li>
          ))}
        </ul>
      </CardContent>
      <div className="p-4 border-t border-amber-500/20 relative z-10">
        <Link href="/premium" className="block">
          <Button variant="outline" className="w-full border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 rounded-full text-xs font-bold h-10 transition-colors bg-white/70 backdrop-blur-xs">
            Explore Premium Plans
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export function SuccessStory() {
  return (
    <Card className="bg-white border border-border/40 shadow-sm rounded-3xl overflow-hidden hover:shadow-md transition-shadow relative">
      <div className="relative h-44 w-full bg-muted">
        <Image 
          src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600&auto=format&fit=crop" 
          alt="Happy Muslim Couple" 
          fill 
          className="object-cover object-center" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-4 text-white">
          <span className="text-[10px] tracking-wider uppercase font-semibold bg-primary/20 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/10">Community Story</span>
        </div>
      </div>
      <CardContent className="p-5 space-y-2">
        <h4 className="font-heading font-semibold text-base text-foreground leading-snug">
          &ldquo;We found our peace here&rdquo;
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Amina and Tariq joined DFX Nikah in 2025. Through curated preferences and shared values, they discovered true compatibility and celebrated their Nikah.
        </p>
        <Link href="/success-stories" className="inline-block text-xs font-bold text-primary hover:underline pt-1">
          Read their story
        </Link>
      </CardContent>
    </Card>
  );
}

/* ── VISITOR CARD ── */
export function VisitorCard({ 
  visitorsCount, 
  avatars 
}: { 
  visitorsCount: number; 
  avatars: string[];
}) {
  return (
    <Card className="bg-white border border-border/40 shadow-sm rounded-3xl hover:shadow-md transition-shadow">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-semibold text-base text-foreground">Recent Profile Visitors</h3>
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>
        
        <div className="flex -space-x-3 items-center">
          {avatars.slice(0, 3).map((avatar, idx) => (
            <div key={idx} className="relative h-10 w-10 rounded-full border-2 border-white overflow-hidden bg-muted z-10">
              <Image src={avatar} alt="Visitor" fill className="object-cover" />
            </div>
          ))}
          {visitorsCount > 3 && (
            <div className="h-10 w-10 rounded-full border-2 border-white bg-[#FCF9F7] flex items-center justify-center text-xs font-semibold text-muted-foreground z-0">
              +{visitorsCount - 3}
            </div>
          )}
        </div>
        
        <p className="text-xs text-muted-foreground">
          {visitorsCount} members viewed your profile this week. Upgrade to Gold to see exactly who they are.
        </p>
      </CardContent>
    </Card>
  );
}

/* ── CONVERSATION CARD ── */
export function ConversationCard({ 
  name, 
  avatar, 
  lastMessage, 
  time, 
  unreadCount, 
  isActive, 
  onClick 
}: { 
  name: string; 
  avatar: string; 
  lastMessage: string; 
  time: string; 
  unreadCount?: number; 
  isActive?: boolean; 
  onClick?: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 p-4 cursor-pointer transition-all duration-200 border-b border-border/30",
        isActive 
          ? "bg-primary/5 border-l-4 border-l-primary" 
          : "hover:bg-[#FCF9F7]"
      )}
    >
      <div className="relative h-12 w-12 shrink-0 rounded-full overflow-hidden border border-border/40 bg-muted">
        <Image src={avatar} alt={name} fill className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <h4 className="font-heading font-semibold text-sm text-foreground truncate">{name}</h4>
          <span className="text-[10px] text-muted-foreground">{time}</span>
        </div>
        <p className="text-xs text-muted-foreground truncate">{lastMessage}</p>
      </div>
      {unreadCount ? (
        <span className="flex h-5 min-w-5 px-1.5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shrink-0">
          {unreadCount}
        </span>
      ) : null}
    </div>
  );
}

/* ── NOTIFICATION CARD ── */
export function NotificationCard({ 
  title, 
  content, 
  time, 
  isUnread 
}: { 
  title: string; 
  content: string; 
  time: string; 
  isUnread?: boolean;
}) {
  return (
    <div className={cn(
      "p-4 rounded-2xl border border-border/30 bg-white shadow-sm hover:shadow-md transition-shadow relative flex gap-3",
      isUnread && "border-l-4 border-l-primary bg-primary/5"
    )}>
      <div className="h-8 w-8 rounded-full bg-[#FCF9F7] flex items-center justify-center text-primary shrink-0">
        <Star className="h-4 w-4" />
      </div>
      <div className="space-y-1">
        <h4 className="font-heading font-semibold text-sm text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{content}</p>
        <span className="text-[10px] text-muted-foreground block pt-1">{time}</span>
      </div>
    </div>
  );
}

/* ── PREFERENCE CARD ── */
export function PreferenceCard({ 
  title, 
  value, 
  icon: Icon 
}: { 
  title: string; 
  value: string; 
  icon: React.ElementType;
}) {
  return (
    <Card className="bg-white border border-border/40 shadow-sm rounded-3xl">
      <CardContent className="p-5 flex gap-4 items-center">
        <div className="h-10 w-10 rounded-xl bg-[#FCF9F7] flex items-center justify-center text-primary border border-border/20 shrink-0">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-semibold">{title}</span>
          <span className="text-sm font-semibold text-foreground mt-0.5 block">{value}</span>
        </div>
      </CardContent>
    </Card>
  );
}
