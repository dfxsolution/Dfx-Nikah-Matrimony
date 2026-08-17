'use client';

import React, { useState, Suspense } from 'react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import { profileService } from '@/features/profile/api/profileService';
import { useUIStore } from '@/stores/ui.store';
import { useMyProfile } from '@/features/profile/hooks/useProfileQueries';
import { ProfileLayout } from '@/components/shared/layouts/ProfileLayout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { EditProfileController } from '@/features/profile/components/controllers/EditProfileController';
import { ProfileSection, InfoItem } from '@/features/profile/components/sections/ProfileSectionGrid';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Camera, 
  MapPin, 
  ShieldCheck, 
  Briefcase, 
  X, 
  Upload, 
  Trash2, 
  Check, 
  Sparkles,
  Crown,
  BookOpen,
  Heart,
  User,
  GraduationCap,
  Scale,
  Calendar,
  Globe,
  Home,
  Sliders,
  CheckCircle2,
  Lock,
  Edit2,
  Share2
} from 'lucide-react';

function MyProfilePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const matchId = searchParams.get('id');

  React.useEffect(() => {
    if (matchId) {
      router.replace(`/profile/${matchId}`);
    }
  }, [matchId, router]);

  const { data: profile, isLoading, isError, refetch } = useMyProfile();
  const { user } = useAuth();
  const addToast = useUIStore((state) => state.addToast);
  const [editingSection, setEditingSection] = useState<'basic' | 'islamic' | 'personal' | 'professional' | 'family' | 'lifestyle' | 'about' | 'privacy' | null>(null);
  
  // Gallery modal state
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (isLoading) {
    return (
      <ProfileLayout>
        <div className="space-y-8 animate-pulse p-4 max-w-6xl mx-auto">
          <Skeleton className="h-[380px] w-full rounded-[32px]" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-64 lg:col-span-2 rounded-[28px]" />
            <Skeleton className="h-64 rounded-[28px]" />
          </div>
        </div>
      </ProfileLayout>
    );
  }

  if (isError || !profile) {
    return (
      <ProfileLayout>
        <div className="p-12 text-center text-destructive font-semibold">Failed to load profile data. Please refresh.</div>
      </ProfileLayout>
    );
  }

  // Calculate age from date of birth
  const birthYear = profile.dateOfBirth ? new Date(profile.dateOfBirth).getFullYear() : 2000;
  const currentAge = 2026 - birthYear; // Pinned to local environment calendar year 2026

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    try {
      await profileService.uploadPhoto(e.target.files[0]);
      await refetch();
      addToast("Photo uploaded successfully!", "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to upload photo.", "error");
    } finally {
      setUploading(false);
    }
  };

  // Photo delete / set-primary are not wired to the backend yet: neither
  // GET /profile/me nor POST /profile/photos/upload ever returns a photo id,
  // only a URL — but DELETE /profile/photos/:photoId and
  // POST /profile/photos/:photoId/primary both require one. This is a
  // documented backend contract gap (see docs/STAGE-5-PROFILE-INTEGRATION.md
  // §"Backend contract gaps"), not a missing frontend feature — showing a
  // clear message here instead of silently pretending it worked.
  const handleDeletePhoto = async () => {
    addToast("Photo removal isn't available yet — check back soon.", "info");
  };

  const handleSetPrimary = async () => {
    addToast("Setting a primary photo isn't available yet — check back soon.", "info");
  };

  const highlightChips = [
    { label: "Practicing Muslim", icon: BookOpen },
    { label: "Family Oriented", icon: Heart },
    { label: "Verified Identity", icon: ShieldCheck },
    { label: "Higher Education", icon: GraduationCap },
    { label: "Willing to Relocate", icon: Globe },
    { label: "Non-Smoker", icon: CheckCircle2 }
  ];

  const compatibilityMetrics = [
    { label: "Religion & Practice", score: 98 },
    { label: "Lifestyle & Values", score: 92 },
    { label: "Education & Career", score: 95 },
    { label: "Location & Relocation", score: 90 },
    { label: "Family Orientation", score: 96 }
  ];

  return (
    <ProfileLayout>
      <div className="max-w-6xl mx-auto py-6 px-4 space-y-6 pb-16">
        
        {/* 1. HERO PROFILE COVER SECTION */}
        <div className="relative rounded-[32px] overflow-hidden bg-white dark:bg-card border border-border/40 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-0">
          
          {/* Hero Left Portrait Image */}
          <div className="relative lg:col-span-5 h-[340px] sm:h-[400px] lg:h-auto min-h-[340px] overflow-hidden">
            <Image 
              src={profile.photos[0] || user?.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600'} 
              alt={user?.name || 'Profile'} 
              fill 
              className="object-cover object-[center_15%] transition-transform duration-700 hover:scale-103" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:hidden" />
            
            {/* Top Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
              {profile.isVerified && (
                <Badge className="bg-emerald-500 text-white font-bold text-xs px-3 py-1 shadow-xs border-0">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Verified Member
                </Badge>
              )}
              {profile.isPremium && (
                <Badge className="bg-amber-500 text-black font-bold text-xs px-3 py-1 shadow-xs border-0">
                  <Crown className="h-3.5 w-3.5 mr-1" /> Gold Member
                </Badge>
              )}
            </div>

            {/* Manage Gallery Button Overlay */}
            <div className="absolute bottom-4 left-4 z-10 lg:hidden">
              <Button 
                onClick={() => setIsGalleryOpen(true)}
                variant="secondary" 
                className="bg-black/50 backdrop-blur-md text-white border-white/20 hover:bg-black/70 rounded-full text-xs font-bold px-4 h-9"
              >
                <Camera className="h-3.5 w-3.5 mr-1.5" /> Manage Gallery ({profile.photos.length})
              </Button>
            </div>
          </div>

          {/* Hero Right Info & Actions */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-card">
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 fill-current" /> Premium Matrimonial Profile
                </span>
                <Badge variant="outline" className="bg-[#FCF9F7] text-primary border-primary/20 font-bold text-xs px-3 py-1 rounded-full">
                  94% Overall Match
                </Badge>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-black font-heading text-foreground tracking-tight">
                  {user?.name || 'Ayesha Rahman'}, {currentAge}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs sm:text-sm font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary shrink-0" /> {user?.location || 'London, UK'}</span>
                  <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-primary shrink-0" /> {profile.profession || 'Professional'}</span>
                  <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-primary shrink-0" /> {profile.educationLevel || 'Graduate'}</span>
                </div>
              </div>

              {/* Quick Profile Summary Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-2.5 rounded-xl bg-[#FCF9F7] border border-primary/5 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">Sect</span>
                  <span className="text-xs font-bold text-foreground capitalize mt-0.5 block">{profile.sect?.replace('_', ' ') || 'Sunni'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FCF9F7] border border-primary/5 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">Practice</span>
                  <span className="text-xs font-bold text-foreground capitalize mt-0.5 block">{profile.religiousPractice?.replace('_', ' ') || 'Practicing'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FCF9F7] border border-primary/5 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">Marital</span>
                  <span className="text-xs font-bold text-foreground capitalize mt-0.5 block">{profile.maritalStatus?.replace('_', ' ') || 'Single'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FCF9F7] border border-primary/5 text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase block">Relocate</span>
                  <span className="text-xs font-bold text-foreground capitalize mt-0.5 block">{profile.relocation ? 'Willing' : 'Flexible'}</span>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-border/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button 
                  onClick={() => setEditingSection('basic')} 
                  className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-5 h-10 shadow-xs gap-1.5"
                >
                  <Edit2 className="h-3.5 w-3.5" /> Edit Profile
                </Button>
                <Button 
                  onClick={() => setIsGalleryOpen(true)}
                  variant="outline" 
                  className="hidden lg:flex border-border/60 hover:bg-[#FCF9F7] text-foreground rounded-full text-xs font-bold px-4 h-10 gap-1.5 bg-white"
                >
                  <Camera className="h-3.5 w-3.5" /> Manage Gallery ({profile.photos.length})
                </Button>
              </div>

              <Button 
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  addToast("Profile link copied!", "info");
                }}
                className="text-xs font-bold text-muted-foreground hover:text-foreground rounded-full h-10 px-3 gap-1.5"
              >
                <Share2 className="h-4 w-4" /> Share Profile
              </Button>
            </div>

          </div>
        </div>

        {/* 2. PROFILE HIGHLIGHTS SUMMARY CHIPS */}
        <div className="bg-white dark:bg-card p-4 rounded-2xl border border-border/30 shadow-xs flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-muted-foreground uppercase tracking-wider mr-2">Key Highlights:</span>
          {highlightChips.map((chip, idx) => (
            <Badge key={idx} variant="secondary" className="bg-[#FCF9F7] hover:bg-primary/5 text-foreground border border-primary/10 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors">
              <chip.icon className="h-3.5 w-3.5 text-primary" />
              <span>{chip.label}</span>
            </Badge>
          ))}
        </div>

        {/* 3. MAIN CONTENT GRID (2 COLUMNS DESKTOP) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN (Span 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Storytelling Card */}
            <ProfileSection title="About Me & Partner Preferences" icon={<BookOpen className="h-5 w-5" />} onEdit={() => setEditingSection('about')}>
              <div className="space-y-5">
                <div className="bg-[#FCF9F7]/80 dark:bg-muted/20 p-4 rounded-2xl border border-primary/5 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-primary uppercase tracking-wider">My Story</h4>
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-normal">
                    {profile.aboutMe || "Alhamdulillah, I am a family-oriented individual who balances modern professional life with traditional Islamic values. I value honesty, kindness, and continuous self-improvement."}
                  </p>
                </div>

                <div className="bg-[#FCF9F7]/80 dark:bg-muted/20 p-4 rounded-2xl border border-primary/5 space-y-1.5">
                  <h4 className="text-xs font-extrabold text-primary uppercase tracking-wider">What I&apos;m Looking For</h4>
                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-normal">
                    {profile.partnerPreferences || "Looking for a grounded and family-oriented partner who values Deen compatibility, respects personal growth, and is ready to build a tranquil Islamic home together."}
                  </p>
                </div>
              </div>
            </ProfileSection>

            {/* Islamic Details Special Accent Card */}
            <ProfileSection 
              title="Islamic & Religious Details" 
              icon={<BookOpen className="h-5 w-5 text-primary" />} 
              onEdit={() => setEditingSection('islamic')}
              headerAccent
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <InfoItem icon={<BookOpen className="h-4 w-4" />} label="Sect" value={<span className="capitalize">{profile.sect?.replace('_', ' ') || 'Sunni'}</span>} />
                <InfoItem icon={<Heart className="h-4 w-4" />} label="Religious Practice" value={<span className="capitalize">{profile.religiousPractice?.replace('_', ' ') || 'Practicing'}</span>} />
                <InfoItem icon={<CheckCircle2 className="h-4 w-4" />} label="Prayer Frequency" value={<span className="capitalize">{profile.prayerFrequency || 'Always'}</span>} />
                <InfoItem icon={<Scale className="h-4 w-4" />} label="Halal Diet" value={<span className="capitalize">{profile.diet || 'Strictly Halal'}</span>} />
                <InfoItem icon={<User className="h-4 w-4" />} label="Revert Status" value={profile.revert ? 'Revert Muslim' : 'Born Muslim'} />
                <InfoItem icon={<Globe className="h-4 w-4" />} label="Quran Recitation" value="Regular Reader" />
              </div>
            </ProfileSection>

            {/* Professional & Education Grid */}
            <ProfileSection title="Education & Career" icon={<Briefcase className="h-5 w-5" />} onEdit={() => setEditingSection('professional')}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InfoItem icon={<Briefcase className="h-4 w-4" />} label="Profession" value={profile.profession || 'Professional'} />
                <InfoItem icon={<GraduationCap className="h-4 w-4" />} label="Education Level" value={profile.educationLevel || 'Graduate Degree'} />
                <InfoItem icon={<Crown className="h-4 w-4" />} label="Income Band" value={profile.incomeBand || 'Undisclosed'} />
              </div>
            </ProfileSection>

          </div>

          {/* RIGHT COLUMN (Span 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Compatibility Breakdown Card */}
            <ProfileSection title="Compatibility Breakdown" icon={<Sparkles className="h-5 w-5 text-primary" />} isEditable={false}>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-border/20">
                  <span className="text-xs font-bold text-foreground">Overall Compatibility Index</span>
                  <span className="text-sm font-black text-primary">94% Match</span>
                </div>

                {compatibilityMetrics.map((metric, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-muted-foreground">{metric.label}</span>
                      <span className="font-bold text-foreground">{metric.score}%</span>
                    </div>
                    <Progress value={metric.score} className="h-1.5 bg-[#FCF9F7]" />
                  </div>
                ))}
              </div>
            </ProfileSection>

            {/* Personal & Family Details */}
            <ProfileSection title="Personal & Family Details" icon={<User className="h-5 w-5" />} onEdit={() => setEditingSection('personal')}>
              <div className="grid grid-cols-2 gap-3">
                <InfoItem icon={<User className="h-4 w-4" />} label="Height" value={profile.height ? `${profile.height} cm` : '168 cm'} />
                <InfoItem icon={<User className="h-4 w-4" />} label="Weight" value={profile.weight ? `${profile.weight} kg` : '55 kg'} />
                <InfoItem icon={<Home className="h-4 w-4" />} label="Marital Status" value={<span className="capitalize">{profile.maritalStatus?.replace('_', ' ') || 'Never Married'}</span>} />
                <InfoItem icon={<Heart className="h-4 w-4" />} label="Children" value={profile.hasChildren ? `Yes (${profile.childrenCount})` : 'No'} />
              </div>

              {profile.languages && profile.languages.length > 0 && (
                <div className="mt-4 pt-3 border-t border-border/20">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">Languages Spoken</span>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.languages.map(lang => (
                      <Badge key={lang} variant="secondary" className="px-2.5 py-0.5 font-bold rounded-full text-[10px] bg-[#FCF9F7] border border-primary/10">{lang}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </ProfileSection>

            {/* Lifestyle & Preferences */}
            <ProfileSection title="Lifestyle & Preferences" icon={<Sliders className="h-5 w-5" />} onEdit={() => setEditingSection('lifestyle')}>
              <div className="grid grid-cols-2 gap-3">
                <InfoItem icon={<Scale className="h-4 w-4" />} label="Diet" value={<span className="capitalize">{profile.diet || 'Halal'}</span>} />
                <InfoItem icon={<CheckCircle2 className="h-4 w-4" />} label="Smoking" value={profile.smoking ? 'Yes' : 'No'} />
                <InfoItem icon={<Globe className="h-4 w-4" />} label="Relocation" value={profile.relocation ? 'Willing to Relocate' : 'Not Willing'} />
                <InfoItem icon={<Lock className="h-4 w-4" />} label="Photo Privacy" value="Public to Members" />
              </div>
            </ProfileSection>

            {/* Account Activity & Verification Card */}
            <ProfileSection title="Account Activity & Verification" icon={<ShieldCheck className="h-5 w-5 text-emerald-600" />} isEditable={false}>
              <div className="space-y-3 text-xs font-medium text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Member Since</span>
                  <span className="font-bold text-foreground">June 2025</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Last Active</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" /> {profile.lastActive ? new Date(profile.lastActive).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Identity Verification</span>
                  {profile.isVerified ? (
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="font-bold text-muted-foreground flex items-center gap-1">
                      Not Verified
                    </span>
                  )}
                </div>
                <div className="pt-2 border-t border-border/20 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground">Profile Completion</span>
                    <span className="text-[11px] font-bold text-primary">{profile.completionScore}%</span>
                  </div>
                  <Progress value={profile.completionScore} className="h-1.5 bg-[#FCF9F7]" />
                </div>
              </div>
            </ProfileSection>

          </div>

        </div>
      </div>

      {/* GALLERY MANAGER MODAL */}
      {isGalleryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setIsGalleryOpen(false)} />
          <div className="relative w-full max-w-2xl bg-white border border-border/30 rounded-[32px] shadow-2xl p-6 md:p-8 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setIsGalleryOpen(false)}
              className="absolute top-4 right-4 h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-2 mb-6">
              <h3 className="font-heading font-black text-xl text-foreground">Manage Photo Gallery</h3>
              <p className="text-xs text-muted-foreground">Manage your matrimonial visibility. Your primary photo is shown on feeds.</p>
            </div>

            {/* Photos Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
              {profile.photos.map((photoUrl, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden aspect-square group border border-border bg-muted">
                  <Image src={photoUrl} alt={`Matrimonial Gallery ${idx + 1}`} fill className="object-cover object-top" />
                  {idx === 0 && (
                    <span className="absolute top-2 left-2 bg-primary text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                      Primary
                    </span>
                  )}
                  {/* Photo Actions Overlay */}
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col justify-end p-2 transition-all gap-1.5">
                    {idx !== 0 && (
                      <button
                        onClick={handleSetPrimary}
                        title="Not available yet"
                        className="w-full bg-white text-foreground hover:bg-muted flex items-center justify-center gap-1 py-1 rounded-lg text-[10px] font-bold transition-colors"
                      >
                        <Check className="h-3 w-3" /> Make Primary
                      </button>
                    )}
                    <button
                      onClick={handleDeletePhoto}
                      title="Not available yet"
                      className="w-full bg-destructive text-white hover:bg-destructive/90 flex items-center justify-center gap-1 py-1 rounded-lg text-[10px] font-bold transition-colors"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              ))}

              {/* Upload photo placeholder button */}
              <label className="relative border-2 border-dashed border-border/60 hover:border-primary/50 cursor-pointer rounded-2xl aspect-square flex flex-col items-center justify-center gap-2 hover:bg-[#FCF9F7]/30 transition-colors">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleUploadPhoto}
                  className="hidden" 
                  disabled={uploading}
                />
                {uploading ? (
                  <span className="text-[10px] font-semibold text-muted-foreground animate-pulse">Uploading...</span>
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[10px] font-bold text-muted-foreground">Add Photo</span>
                  </>
                )}
              </label>
            </div>

            <div className="flex justify-end pt-4 border-t border-border/20">
              <Button onClick={() => setIsGalleryOpen(false)} className="bg-primary hover:opacity-95 text-white rounded-full font-bold text-xs px-6 py-3 h-auto">
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Adaptive Inline Edit Controller */}
      <EditProfileController 
        section={editingSection} 
        onClose={() => setEditingSection(null)} 
        defaultValues={profile}
      />

    </ProfileLayout>
  );
}

export default function MyProfilePage() {
  return (
    <Suspense fallback={
      <ProfileLayout>
        <div className="space-y-8 animate-pulse p-4 max-w-6xl mx-auto">
          <Skeleton className="h-[380px] w-full rounded-[32px]" />
        </div>
      </ProfileLayout>
    }>
      <MyProfilePageContent />
    </Suspense>
  );
}
