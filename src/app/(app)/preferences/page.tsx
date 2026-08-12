'use client';

import React, { useState, useEffect } from 'react';
import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { 
  PreferenceService, 
  PreferenceSection, 
  UserPreferencesData 
} from '@/features/preferences/api/preferenceService';
import { PreferenceEditModal } from '@/features/preferences/components/PreferenceEditModal';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Sliders, 
  User, 
  Clock, 
  MapPin, 
  Award, 
  Briefcase, 
  Users, 
  Globe, 
  Edit3, 
  RotateCcw, 
  Sparkles, 
  CheckCircle2,
  Check
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PreferencesPage() {
  const router = useRouter();
  const [prefData, setPrefData] = useState<UserPreferencesData | null>(null);
  const [editingSection, setEditingSection] = useState<PreferenceSection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSavedToast, setHasSavedToast] = useState(false);

  useEffect(() => {
    PreferenceService.getPreferences().then((data) => {
      setPrefData(data);
      setIsLoading(false);
    });
  }, []);

  const handleUpdate = (id: string, newValue: string) => {
    PreferenceService.updatePreference(id, newValue).then((updated) => {
      setPrefData(updated);
      setHasSavedToast(true);
      setTimeout(() => setHasSavedToast(false), 3000);
    });
  };

  const handleReset = () => {
    PreferenceService.resetPreferences().then((reset) => {
      setPrefData(reset);
      setHasSavedToast(true);
      setTimeout(() => setHasSavedToast(false), 3000);
    });
  };

  const getIconForSection = (id: string) => {
    switch (id) {
      case 'sect': return Sliders;
      case 'age': return User;
      case 'timeline': return Clock;
      case 'location': return MapPin;
      case 'education': return Award;
      case 'career': return Briefcase;
      case 'family': return Users;
      case 'languages': return Globe;
      default: return Sliders;
    }
  };

  if (isLoading || !prefData) {
    return (
      <div className="p-8 text-center text-muted-foreground text-sm font-semibold animate-pulse">
        Loading Partner Preferences...
      </div>
    );
  }

  // Group sections by category
  const categories = Array.from(new Set(prefData.sections.map(s => s.category)));

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header with Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <SectionHeader 
            badge="Matrimonial Filters"
            title="Partner Preferences"
            description="Customize the traits, location, and Islamic values you look for in a companion."
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5">
          <Button 
            variant="outline" 
            onClick={handleReset} 
            className="rounded-full text-xs font-bold px-4 h-10 border-border/60 hover:bg-muted bg-white gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Reset Preferences</span>
          </Button>

          <Button 
            onClick={() => router.push('/matches')} 
            className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-5 h-10 shadow-sm gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 fill-current" />
            <span>Preview Matching Impact</span>
          </Button>
        </div>
      </div>

      {/* Save Toast Notification */}
      {hasSavedToast && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 p-4 rounded-2xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>Partner preferences updated successfully! Matching recommendations recalculated.</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setHasSavedToast(false)} className="text-xs font-bold text-emerald-700 hover:bg-emerald-500/10">
            Dismiss
          </Button>
        </div>
      )}

      {/* 2. Interactive Progress Banner */}
      <div className="bg-white p-6 rounded-[28px] border border-border/40 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-primary uppercase tracking-wider block">Preferences Completion</span>
            <h2 className="font-heading font-black text-2xl text-foreground">
              {prefData.completionPercentage}% Complete
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-500/10 px-3.5 py-2 rounded-xl border border-emerald-500/20">
            <Check className="h-4 w-4 text-emerald-600 stroke-[3px]" />
            <span>Completing your preferences improves compatibility accuracy by 32%</span>
          </div>
        </div>

        <Progress value={prefData.completionPercentage} className="h-2.5 bg-[#FCF9F7]" />
      </div>

      {/* 3. Grouped Preference Cards */}
      <div className="space-y-8">
        {categories.map((cat, cidx) => {
          const categorySections = prefData.sections.filter(s => s.category === cat);
          return (
            <div key={cidx} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/30 pb-2">
                <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wider">{cat}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {categorySections.map((sec) => {
                  const Icon = getIconForSection(sec.id);
                  return (
                    <div 
                      key={sec.id} 
                      onClick={() => setEditingSection(sec)}
                      className="group bg-white p-5 rounded-[24px] border border-border/40 hover:border-primary/40 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 hover:-translate-y-0.5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="h-10 w-10 rounded-2xl bg-[#FCF9F7] border border-border/30 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                            <Icon className="h-5 w-5" />
                          </div>
                          <Button variant="ghost" size="icon-sm" className="h-8 w-8 rounded-full text-muted-foreground group-hover:text-primary group-hover:bg-primary/5">
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">{sec.title}</span>
                          <p className="text-xs font-extrabold text-foreground mt-1 group-hover:text-primary transition-colors leading-normal">
                            {sec.value}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border/10 flex items-center justify-between text-[11px] text-muted-foreground font-semibold">
                        <span>Click to update</span>
                        <span className="text-primary font-bold opacity-0 group-hover:opacity-100 transition-opacity">Edit &rarr;</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Edit Drawer / Modal */}
      <PreferenceEditModal 
        section={editingSection}
        onClose={() => setEditingSection(null)}
        onSave={handleUpdate}
      />
    </div>
  );
}
