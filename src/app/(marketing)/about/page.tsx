import React from 'react';
import { 
  Heart, 
  ShieldCheck, 
  EyeOff, 
  Users, 
  BookOpen, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function AboutPage() {
  const coreValues = [
    {
      title: "Shariah Alignment & Dignity",
      desc: "Built from the ground up to respect Islamic etiquette. From optional Wali CC involvement to clean goal-oriented conversations, every feature honors the sanctity of matrimony.",
      icon: BookOpen
    },
    {
      title: "Manual Identity Verification",
      desc: "Zero tolerance for fake accounts or catfishing. Our operations team manually inspects matching photo IDs and profiles to foster an environment of high trust.",
      icon: ShieldCheck
    },
    {
      title: "Privacy & Stealth Control",
      desc: "You remain in complete control of your photo gallery and personal data. Reveal your photos only to profiles you explicitly approve and trust.",
      icon: EyeOff
    },
    {
      title: "Intentionality Over Swiping",
      desc: "We eliminate endless addictive swiping in favor of curated daily picks based on deep Deen practice, lifestyle, and relocation compatibility.",
      icon: Sparkles
    }
  ];

  return (
    <div className="bg-[#fcf9f8] min-h-screen py-16 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 space-y-24">
      
      {/* Page Header */}
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-4 py-1.5 rounded-full inline-block">
          Our Foundation & Philosophy
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-foreground tracking-tight leading-tight">
          About DFX Nikah
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Reinventing Muslim matchmaking with dignity, manual verification, and uncompromised Islamic values.
        </p>
      </div>

      {/* Mission & Vision Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Mission Box */}
        <div className="bg-white p-8 lg:p-10 rounded-[32px] border border-border/30 shadow-xs space-y-4 relative overflow-hidden">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
            <Heart className="h-6 w-6 fill-current" />
          </div>
          <span className="text-xs font-bold text-primary uppercase tracking-wider block">Our Mission</span>
          <h2 className="text-2xl font-heading font-black text-foreground">Creating a Serene Sanctuary for Nikah</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Our mission is to empower Muslims worldwide to find compatible life partners in an atmosphere of respect, transparency, and Islamic decorum. We believe finding a spouse should be a dignified journey that brings peace to individuals and families alike.
          </p>
        </div>

        {/* Vision Box */}
        <div className="bg-white p-8 lg:p-10 rounded-[32px] border border-border/30 shadow-xs space-y-4 relative overflow-hidden">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
            <Users className="h-6 w-6" />
          </div>
          <span className="text-xs font-bold text-primary uppercase tracking-wider block">Our Vision</span>
          <h2 className="text-2xl font-heading font-black text-foreground">The Gold Standard in Islamic Matchmaking</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            We envision a world where Muslims no longer have to choose between modern digital convenience and traditional Islamic values. DFX Nikah sets the global benchmark for safety, privacy, and intentional matchmaking.
          </p>
        </div>
      </div>

      {/* Core Islamic Values & Privacy Standards */}
      <div className="space-y-12 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-heading font-black text-foreground">
            Our Core Commitments & Standards
          </h2>
          <p className="text-muted-foreground text-sm">
            Four pillars that define the DFX Nikah experience for every single member.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {coreValues.map((val, idx) => (
            <div key={idx} className="bg-white p-8 rounded-[32px] border border-border/30 shadow-xs flex items-start gap-6 hover:shadow-md transition-all">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <val.icon className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-heading text-lg font-bold text-foreground">{val.title}</h3>
                <p className="text-muted-foreground text-xs md:text-sm leading-relaxed">{val.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Process & Community Commitment */}
      <div className="bg-white p-10 lg:p-14 rounded-[36px] border border-border/30 shadow-xs max-w-5xl mx-auto space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3.5 py-1 rounded-full inline-block">
            Strict Safety Record
          </span>
          <h2 className="text-3xl font-heading font-black text-foreground">
            Our Community Verification & Privacy Commitment
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            We operate with a dedicated human moderation team based in London and Dubai. Every photo, profile description, and verification document is audited before activation. We enforce strict anti-harassment guidelines and maintain stealth controls to protect our sisters and brothers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-border/20 text-xs">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="font-semibold text-foreground">100% Manual ID Verification</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="font-semibold text-foreground">End-to-End Data Encryption</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span className="font-semibold text-foreground">Zero Ads or Data Monetization</span>
          </div>
        </div>
      </div>

    </div>
  );
}
