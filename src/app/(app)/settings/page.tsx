'use client';

import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { 
  ShieldCheck, 
  Bell, 
  User, 
  CreditCard, 
  Lock, 
  Eye, 
  Globe, 
  Trash2,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const settingsSections = [
    {
      title: "Matrimonial Privacy",
      items: [
        { label: "Photo Visibility", desc: "Choose who can see your photos (e.g. verified members only, or blurred photos)", icon: Eye, action: "Manage" },
        { label: "Profile Stealth Mode", desc: "Browse profiles without appearing in their recent visitors log", icon: ShieldCheck, action: "Go Stealth" }
      ]
    },
    {
      title: "Account & Subscriptions",
      items: [
        { label: "Gold Subscription", desc: "Your plan is active. Next billing date: Sept 12, 2026", icon: CreditCard, action: "View Plan" },
        { label: "Language Preferences", desc: "Current language: English (US)", icon: Globe, action: "Change" }
      ]
    },
    {
      title: "Security & Safety",
      items: [
        { label: "Change Password", desc: "Update your login credentials", icon: Lock, action: "Update" },
        { label: "Deactivate Account", desc: "Temporarily pause or permanently delete your account", icon: Trash2, action: "Deactivate", danger: true }
      ]
    }
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <SectionHeader 
            badge="Account controls"
            title="Matrimonial Settings"
            description="Manage your privacy filters, account security, and active premium subscriptions."
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-8 max-w-3xl mx-auto">
        {settingsSections.map((section, idx) => (
          <div key={idx} className="space-y-4">
            <h3 className="font-heading font-extrabold text-sm text-muted-foreground uppercase tracking-wider pl-2">
              {section.title}
            </h3>
            <Card className="bg-white border border-border/40 rounded-3xl overflow-hidden shadow-xs">
              <CardContent className="p-0 divide-y divide-border/30">
                {section.items.map((item, iIdx) => (
                  <div key={iIdx} className="p-6 flex items-center justify-between gap-4 bg-white hover:bg-[#FCF9F7]/10 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-2xl bg-[#FCF9F7] flex items-center justify-center text-primary shrink-0 border border-border/10">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-heading font-bold text-sm text-foreground">{item.label}</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      className={`rounded-full text-xs font-semibold h-9 px-4 shrink-0 border-border/60 ${item.danger ? 'text-destructive border-destructive/20 hover:bg-destructive/5' : 'hover:bg-white'}`}
                    >
                      {item.action}
                      <ChevronRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
