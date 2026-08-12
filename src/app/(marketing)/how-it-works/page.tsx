import React from 'react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { 
  UserPlus, 
  ShieldCheck, 
  Sparkles, 
  Search, 
  Users, 
  MessageSquare, 
  Heart,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function HowItWorksPage() {
  const steps = [
    {
      step: "01",
      title: "Create Your Dignified Profile",
      subtitle: "Set your foundations",
      desc: "Begin your intentional journey by detailing your religious practices, Islamic sectarian preferences, education background, career milestones, and family values. Your profile is designed to highlight what truly matters for a lifelong marriage.",
      icon: UserPlus,
      image: "https://images.unsplash.com/photo-1544717302-de2939b7ef71?q=80&w=800&auto=format&fit=crop",
      badge: "Step 1 — Foundation"
    },
    {
      step: "02",
      title: "Stringent Identity Verification",
      subtitle: "Zero compromise on trust",
      desc: "Every account undergoes manual identity review by our moderation team before appearing in recommendations. Look for the green verified badge that confirms authentic identity and background check completion.",
      icon: ShieldCheck,
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=crop",
      badge: "Step 2 — Trust & Safety"
    },
    {
      step: "03",
      title: "AI Compatibility Matching",
      subtitle: "Beyond surface-level swiping",
      desc: "Our matching engine analyzes Deen practice consistency, life vision, family involvement expectations, and relocation preferences to deliver high-compatibility match recommendations every single day.",
      icon: Sparkles,
      image: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?q=80&w=800&auto=format&fit=crop",
      badge: "Step 3 — Smart Discovery"
    },
    {
      step: "04",
      title: "Browse Curated Matches",
      subtitle: "Quality over quantity",
      desc: "Explore detailed profile cards with full photography, education details, and glass compatibility badges. Refine recommendations seamlessly using Airbnb-inspired pill filters and sort parameters.",
      icon: Search,
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=800&auto=format&fit=crop",
      badge: "Step 4 — Exploration"
    },
    {
      step: "05",
      title: "Wali & Family Involvement",
      subtitle: "Honor Islamic traditions",
      desc: "Optionally include your Wali or family representative from day one. You can copy your Wali on conversations or allow them to receive updates as you evaluate potential matches.",
      icon: Users,
      image: "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=800&auto=format&fit=crop",
      badge: "Step 5 — Family Harmony"
    },
    {
      step: "06",
      title: "Safe & Private Conversations",
      subtitle: "Complete privacy control",
      desc: "Communicate securely within DFX Nikah with built-in photo stealth controls. Choose when to reveal your photo gallery and converse with dignity in a respectful, goal-oriented environment.",
      icon: MessageSquare,
      image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop",
      badge: "Step 6 — Respectful Chat"
    },
    {
      step: "07",
      title: "Blessed Nikah Journey",
      subtitle: "Complete half your deen",
      desc: "Transition from intentional digital conversations to family meetings and Nikah planning. Join hundreds of couples who completed their half of Deen with blessing and peace of mind.",
      icon: Heart,
      image: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
      badge: "Step 7 — Sacred Union"
    }
  ];

  return (
    <div className="bg-[#fcf9f8] min-h-screen py-16 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10">
      
      {/* Header Section */}
      <div className="max-w-3xl mx-auto text-center mb-20 space-y-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-4 py-1.5 rounded-full inline-block">
          Our Methodology
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-foreground tracking-tight leading-tight">
          A Dignified 7-Step Journey to Nikah
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          DFX Nikah transforms matrimonial search into a serene, Shariah-compliant experience designed to bring intentional Muslim hearts together.
        </p>
      </div>

      {/* Alternating Steps Section */}
      <div className="space-y-24">
        {steps.map((item, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <div 
              key={item.step}
              className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-16 bg-white p-8 lg:p-12 rounded-[36px] border border-border/30 shadow-xs hover:shadow-md transition-all duration-300`}
            >
              {/* Image Column */}
              <div className="w-full lg:w-1/2 aspect-[4/3] relative rounded-[28px] overflow-hidden border border-border/20 shadow-xs group">
                <Image 
                  src={item.image} 
                  alt={item.title} 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 z-10">
                  <span className="bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {item.badge}
                  </span>
                </div>
              </div>

              {/* Content Column */}
              <div className="w-full lg:w-1/2 space-y-6">
                <div className="flex items-center gap-3">
                  <span className="text-4xl font-black font-heading text-primary/30">
                    {item.step}
                  </span>
                  <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <item.icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    {item.subtitle}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-heading font-extrabold text-foreground">
                    {item.title}
                  </h2>
                </div>

                <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* CTA Footer Block */}
      <div className="mt-24 text-center bg-gradient-to-br from-primary to-[#9c4050] text-white p-12 lg:p-16 rounded-[40px] shadow-xl space-y-6">
        <h2 className="text-3xl md:text-4xl font-heading font-black">
          Ready to Begin Your Intentional Journey?
        </h2>
        <p className="text-white/90 text-base max-w-xl mx-auto leading-relaxed">
          Create your free verified profile today and discover compatible Muslim singles looking for marriage.
        </p>
        <div className="pt-2">
          <Link href="/auth/register">
            <Button className="bg-white text-primary hover:bg-white/90 text-sm font-bold px-8 py-6 rounded-full shadow-lg hover:scale-105 transition-all">
              Start Free Profile <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

    </div>
  );
}
