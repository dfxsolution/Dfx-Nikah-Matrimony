'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';



import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';


import { SafeImage as Image } from '@/components/ui/safe-image';
import { mockMatches } from '@/lib/mock/matches';

import { InterestButton } from '@/components/shared/InterestButton';
import { ProfileCard } from '@/components/shared/ProfileCard';


import { 
  SectionHeader, 
  UpgradeCard, 
  SuccessStory,
  MatchCard 
} from '@/components/shared/NikahComponentSystem';
import { 
  ShieldCheck, 
  Calendar, 
  Sparkles,
  MapPin,
  Briefcase,
  CheckCircle2,
  Heart,
  MapPinIcon,
  User,
  Sliders
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { useMatchActions } from '@/hooks/useMatchActions';

import { useVerificationStatus } from '@/features/verification/hooks/useVerificationQueries';
import { useMyProfile } from '@/features/profile/hooks/useProfileQueries';

export function HomePage() {
  const router = useRouter();
  const { executePremiumFeature } = useMatchActions();
  const { user } = useAuth();
  // Real backend verification status (Stage 8) — GET /verification/status,
  // never a local store.
  const { data: verification } = useVerificationStatus();
  const userVerificationStatus = verification?.status ?? 'NOT_STARTED';
  // Real, backend-authoritative profile completion score (Stage 5) — replaces
  // the previous value, which was incorrectly derived from verification status.
  const { data: profile } = useMyProfile();
  const completionScore = profile?.completionScore ?? 0;
  // Deterministic daily matrimonial insight (SSR & Client safe)
  const insightMessage = "Completing your partner preferences improves compatibility recommendations.";
  const topMatch = mockMatches[2] || mockMatches[0];
  const recommendations = mockMatches.slice(0, 3);

  const visitorAvatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
  ];
  

  const recentActivities = [
    { text: "Sarah liked your response on Family Values", time: "2h ago", icon: Heart, color: "text-rose-500" },
    { text: "Your profile was verified by our admin team", time: "5h ago", icon: ShieldCheck, color: "text-emerald-500" },
    { text: "New matched recommendation based on Deen practices", time: "1d ago", icon: Sparkles, color: "text-amber-500" }
  ];


  const events = [
    { title: "London Muslim Matrimonial Event", date: "Oct 24, 2024", location: "Central London", fee: "Premium Free" },
    { title: "Birmingham Professionals Meetup", date: "Nov 02, 2024", location: "Edgbaston", fee: "Free Entry" }
  ];



  return (
    <div className="space-y-4 pb-8">
      {/* 1. FIRST-FOLD VIEWPORT CONTAINER (Ends cleanly at viewport bottom with zero peeking) */}
      <div className="md:min-h-[calc(100vh-5.5rem)] flex flex-col justify-between space-y-4 pb-2">
        {/* INSPIRATIONAL HERO BANNER */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-border/40 shadow-xs">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <h1 className="text-xl sm:text-2xl font-heading font-black text-foreground tracking-tight">
                Assalamu Alaikum, {user?.firstName || 'Ayesha'}.
              </h1>
              <p className="text-muted-foreground text-xs font-medium leading-relaxed">
                Today&apos;s personalized compatibility recommendations are ready.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/matches">
                <Button className="inline-flex items-center justify-center whitespace-nowrap shrink-0 bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-3.5 h-8 shadow-xs transition-transform active:scale-95 duration-100 gap-1.5">
                  <Heart className="h-3.5 w-3.5 fill-current shrink-0" />
                  <span>Browse Matches</span>
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" className="inline-flex items-center justify-center whitespace-nowrap shrink-0 border-border/60 hover:bg-[#FCF9F7] text-foreground rounded-full text-xs font-bold px-3.5 h-8 transition-transform active:scale-95 duration-100 bg-white gap-1.5">
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>Complete Profile</span>
                </Button>
              </Link>
              <Link href="/preferences">
                <Button variant="outline" className="inline-flex items-center justify-center whitespace-nowrap shrink-0 border-border/60 hover:bg-[#FCF9F7] text-foreground rounded-full text-xs font-bold px-3.5 h-8 transition-transform active:scale-95 duration-100 bg-white gap-1.5">
                  <Sliders className="h-3.5 w-3.5 shrink-0" />
                  <span>Preferences</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-border/20 flex items-center gap-2.5 bg-[#FCF9F7]/50 py-1.5 px-3 rounded-xl border border-primary/5">
            <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Sparkles className="h-3 w-3 fill-current" />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold text-primary text-[10px] uppercase tracking-wider shrink-0">Today&apos;s Insight:</span>
              <span className="text-muted-foreground font-semibold truncate">Complete your partner preferences for even better matches.</span>
            </div>
          </div>
        </div>

        {/* FIRST-FOLD BENTO GRID (Flex-1 Consumption) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch flex-1 min-h-[340px]">
          <Card className="col-span-1 md:col-span-4 bg-white border border-border/40 rounded-2xl shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden h-full">

            <CardContent className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-muted-foreground">Profile completion</span>
                  <span className="h-5 w-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-end justify-between">
                    <span className="text-2xl font-black font-heading text-foreground">
                      {completionScore}% Complete
                    </span>
                  </div>
                  <Progress
                    value={completionScore}
                    className="h-2 bg-[#FCF9F7]"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug font-semibold text-primary mt-2">
                  {userVerificationStatus === 'APPROVED'
                    ? 'Your profile is fully complete & verified!'
                    : (userVerificationStatus === 'UNDER_REVIEW' || userVerificationStatus === 'PENDING')
                    ? 'Identity verification is currently under compliance review.'
                    : 'Verify your identity to earn the Verified Member Badge.'}
                </p>
              </div>

              <ul className="space-y-1.5 pt-2 border-t border-border/30 mt-auto">
                <li className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" /> Verified Email &amp; Phone
                </li>
                <li className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" /> Professional Bio &amp; Photos
                </li>
                <li className="flex items-center gap-2 text-[11px] text-foreground font-bold">
                  {userVerificationStatus === 'APPROVED' ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span>Identity Verified</span>
                    </>
                  ) : (userVerificationStatus === 'UNDER_REVIEW' || userVerificationStatus === 'PENDING') ? (
                    <>
                      <div className="h-3.5 w-3.5 rounded-full border border-amber-500 shrink-0 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      </div>
                      <span className="text-amber-700">Identity Verification (Under Review)</span>
                    </>
                  ) : (userVerificationStatus === 'REJECTED' || userVerificationStatus === 'RESUBMIT') ? (
                    <>
                      <div className="h-3.5 w-3.5 rounded-full border border-rose-500 shrink-0 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                      </div>
                      <span className="text-rose-700">Identity Verification (Action Required)</span>
                    </>
                  ) : (
                    <>
                      <div className="h-3.5 w-3.5 rounded-full border border-primary shrink-0 flex items-center justify-center">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      </div>
                      <span>Identity Verification (Recommended)</span>
                    </>
                  )}
                </li>
              </ul>
            </CardContent>

            <div className="p-3 border-t border-border/30 bg-muted/10 mt-auto">
              <Link href="/onboarding?step=identity_verification" className="block">
                <Button variant="outline" className="w-full rounded-full text-xs font-bold h-9 border-border/60 hover:bg-[#FCF9F7] bg-white">
                  {(userVerificationStatus === 'UNDER_REVIEW' || userVerificationStatus === 'PENDING') ? 'View Verification Status' : userVerificationStatus === 'APPROVED' ? 'View Verified Profile' : 'Start Identity Verification'}
                </Button>
              </Link>
            </div>
          </Card>

          {/* Recommended For You / Today's Best Match (Span 8) */}
          <div className="col-span-1 md:col-span-8 h-full">
            <ProfileCard
              profile={{
                id: topMatch.id,
                name: topMatch.name,
                age: topMatch.age,
                location: `${topMatch.location.city}, ${topMatch.location.country}`,
                profession: topMatch.profession,
                education: topMatch.education,
                sect: topMatch.sect,
                practiceLevel: topMatch.religiousPractice || 'Practicing Deen',
                photoUrl: topMatch.photos[0],
                compatibilityScore: 94,
                verified: true,
                premium: true,
                whyRecommended: [
                  `Same religious practice (${topMatch.sect})`,
                  `Similar education level (${topMatch.education})`,
                  'Preferred age range & lifestyle match',
                ],
              }}
              variant="hero"
            />
          </div>
        </div>
      </div>

      {/* 2. SECOND-FOLD CONTAINER (Revealed only when scrolling down) */}
      <div className="pt-6 space-y-8 border-t border-border/20 mt-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Polished Recent Visitors Card (Span 4) */}
          <Card className="col-span-1 md:col-span-4 bg-white border border-border/40 shadow-xs rounded-[28px] hover:shadow-md transition-shadow flex flex-col justify-between">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-black text-sm text-foreground">Recent Visitors</h3>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3 items-center">
                  {visitorAvatars.map((avatar, idx) => (
                    <div key={idx} className="relative h-9 w-9 rounded-full border-2 border-white overflow-hidden bg-muted z-10">
                      <Image src={avatar} alt="Visitor avatar" fill className="object-cover" />
                    </div>
                  ))}
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-foreground block">7 Profile Views</span>
                  <span className="text-[10px] text-muted-foreground block">Last visit: 2h ago</span>
                </div>
              </div>
              
              <p className="text-xs text-muted-foreground leading-relaxed">
                Seven verified members viewed your profile this week. Upgrade to Gold to see exactly who they are.
              </p>
            </CardContent>
            <div className="p-4 border-t border-border/30 bg-muted/5">
              <Button 
                variant="outline" 
                onClick={() => executePremiumFeature('Reveal Visitors', () => router.push('/premium'))}
                className="w-full rounded-full text-xs font-bold h-10 border-border/60 hover:bg-[#FCF9F7] bg-white"
              >
                Reveal Visitors
              </Button>
            </div>
          </Card>

          {/* Upgrade Premium (Span 4) */}
          <div className="col-span-1 md:col-span-4">
            <UpgradeCard />
          </div>

          {/* Success Story (Span 4) */}
          <div className="col-span-1 md:col-span-4">
            <SuccessStory />
          </div>
        </div>

        {/* AI Recommendations Slider Section Header */}
        <div className="pt-4">
          <SectionHeader 
            badge="Curated Profiles"
            title="Daily Recommendations"
            description="Highly compatible profiles matching your Deen requirements and life goals."
          />
        </div>

        {/* AI Matches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {recommendations.map((profile) => (
            <div key={profile.id} className="col-span-1 md:col-span-4">
              <ProfileCard
                profile={{
                  id: profile.id,
                  name: profile.name,
                  age: profile.age,
                  location: `${profile.location.city}, ${profile.location.country}`,
                  profession: profile.profession,
                  education: profile.education || 'Bachelor Degree',
                  sect: profile.sect,
                  practiceLevel: profile.religiousPractice || 'Practicing Deen',
                  photoUrl: profile.photos[0] || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80',
                  compatibilityScore: profile.compatibilityScore || 90,
                  verified: profile.isVerified,
                  premium: profile.isPremium,
                }}
                variant="dailyRecommendation"
              />
            </div>
          ))}
        </div>

        {/* Upcoming Events (Span 8) */}
        <Card className="col-span-1 md:col-span-8 bg-white border border-border/40 rounded-[28px] shadow-xs flex flex-col justify-between">
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-black text-sm text-foreground">Upcoming Matrimonial Events</h3>
              <Link href="/events" className="text-xs font-bold text-primary hover:underline">
                All Events
              </Link>
            </div>
            <div className="space-y-4">
              {events.map((evt, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-[#FCF9F7] border border-border/30 gap-4 hover:shadow-xs transition-shadow">
                  <div className="space-y-1">
                    <h4 className="font-heading font-bold text-sm text-foreground">{evt.title}</h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-primary/75" /> {evt.date}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <MapPinIcon className="h-3.5 w-3.5 text-primary/75" /> {evt.location}
                    </p>
                  </div>
                  <Badge className="bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold border-0 text-[10px] w-fit rounded-full px-3 py-1">
                    {evt.fee}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity (Span 4) */}
        <Card className="col-span-1 md:col-span-4 bg-white border border-border/40 rounded-[28px] shadow-xs flex flex-col justify-between">
          <CardContent className="p-6 space-y-6">
            <h3 className="font-heading font-black text-sm text-foreground">Activity Log</h3>
            <div className="space-y-4">
              {recentActivities.map((act, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className="h-7 w-7 rounded-full bg-[#FCF9F7] flex items-center justify-center shrink-0">
                    <act.icon className={`h-4 w-4 ${act.color}`} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground leading-normal">{act.text}</p>
                    <span className="text-[10px] text-muted-foreground block">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
