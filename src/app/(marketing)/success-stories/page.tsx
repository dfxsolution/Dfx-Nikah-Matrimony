import React from 'react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { Quote, Heart, Calendar, MapPin, Play, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function SuccessStoriesPage() {
  const featuredVideoStory = {
    names: "Sarah & Ahmed",
    location: "London, United Kingdom",
    weddingDate: "Married May 2025",
    videoThumbnail: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop",
    quote: "We met on DFX Nikah and it felt like it was written. The focus on privacy, Deen compatibility, and family involvement made the entire process so respectful and serene.",
    timeline: [
      { date: "Oct 2024", event: "Matched on DFX Nikah based on Sunni Deen compatibility" },
      { date: "Dec 2024", event: "Wali & parents introduced for initial family meeting" },
      { date: "Feb 2025", event: "Official Engagement & Khatba" },
      { date: "May 2025", event: "Blessed Nikah Ceremony in London" }
    ]
  };

  const coupleStories = [
    {
      names: "Zayd & Yasmin",
      location: "Manchester, UK",
      weddingDate: "June 2025",
      photo: "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=600&auto=format&fit=crop",
      quote: "DFX Nikah gave us a space to communicate with respect and transparency. The verification process and values-based filters matched us perfectly on our religious and family goals.",
      gallery: [
        "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=300&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=300&auto=format&fit=crop"
      ]
    },
    {
      names: "Tariq & Farah",
      location: "Toronto, Canada",
      weddingDate: "August 2025",
      photo: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600&auto=format&fit=crop",
      quote: "We appreciated the stealth privacy options and photo controls. We matched on Deen compatibility and completed our Nikah within 8 months. Alhamdulillah!",
      gallery: [
        "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=300&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=300&auto=format&fit=crop"
      ]
    },
    {
      names: "Omar & Ayesha",
      location: "Dubai, UAE",
      weddingDate: "January 2026",
      photo: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop",
      quote: "Finding a spouse who shares both professional ambitions and traditional Islamic values seemed impossible until we found DFX Nikah. Truly a blessed platform.",
      gallery: [
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=300&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=300&auto=format&fit=crop"
      ]
    }
  ];

  return (
    <div className="bg-[#fcf9f8] min-h-screen py-2 sm:py-3 md:py-3 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-4 md:space-y-5">
      
      {/* Page Header */}
      <div className="max-w-4xl mx-auto text-center space-y-1.5">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-4 py-1 rounded-full inline-block">
          Alhamdulillah • Real Unions
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-[40px] lg:text-[40px] font-heading font-black text-foreground tracking-tight leading-tight lg:whitespace-nowrap">
          Success Stories &amp; Blessed Unions
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-3xl mx-auto leading-relaxed">
          Read inspiring stories from Muslim couples who found their lifelong partner and completed half their Deen on DFX Nikah.
        </p>
      </div>

      {/* Featured Video / Story Spotlight Section */}
      <div className="bg-white rounded-[36px] border border-border/30 shadow-md p-5 lg:p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
          <Heart className="h-4 w-4 fill-current text-primary" /> Featured Couple Spotlight
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Video Preview Box */}
          <div className="relative aspect-[16/10] rounded-[28px] overflow-hidden border border-border/20 shadow-md group cursor-pointer">
            <Image 
              src={featuredVideoStory.videoThumbnail} 
              alt={featuredVideoStory.names} 
              fill 
              className="object-cover group-hover:scale-105 transition-transform duration-700" 
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
            
            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-16 rounded-full bg-white/90 backdrop-blur-md text-primary flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                <Play className="h-7 w-7 fill-current ml-1" />
              </div>
            </div>
          </div>

          {/* Details & Timeline Box */}
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-heading font-black text-foreground">
                {featuredVideoStory.names}
              </h2>
              <div className="flex items-center gap-4 text-xs text-muted-foreground font-semibold mt-1">
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary" /> {featuredVideoStory.location}</span>
                <span className="flex items-center gap-1 text-primary font-bold"><Calendar className="h-3.5 w-3.5" /> {featuredVideoStory.weddingDate}</span>
              </div>
            </div>

            <div className="relative pl-6 border-l-2 border-primary/30 py-1">
              <Quote className="h-6 w-6 text-primary/20 absolute -left-3 -top-3 bg-white" />
              <p className="text-muted-foreground text-sm italic leading-relaxed">
                &ldquo;{featuredVideoStory.quote}&rdquo;
              </p>
            </div>

            {/* Marriage Timeline */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Their Matrimonial Timeline</h4>
              <div className="space-y-2">
                {featuredVideoStory.timeline.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-foreground mr-1.5">{item.date}:</span>
                      <span className="text-muted-foreground">{item.event}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Couple Cards Grid with Wedding Galleries */}
      <div className="space-y-10">
        <h2 className="text-2xl font-heading font-bold text-foreground text-center">
          More Couples Who Completed Their Deen
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {coupleStories.map((story, idx) => (
            <div key={idx} className="bg-white rounded-[32px] overflow-hidden border border-border/30 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between p-6 space-y-6">
              
              {/* Main Photo */}
              <div className="space-y-4">
                <div className="aspect-[4/3] relative rounded-[24px] overflow-hidden border border-border/20">
                  <Image 
                    src={story.photo} 
                    alt={story.names} 
                    fill 
                    className="object-cover" 
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="font-heading font-bold text-xl text-foreground">{story.names}</h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{story.location}</span>
                    <span className="text-primary font-bold">{story.weddingDate}</span>
                  </div>
                </div>

                <p className="text-muted-foreground text-xs leading-relaxed italic bg-[#FCF9F7] p-4 rounded-2xl border border-primary/5">
                  &ldquo;{story.quote}&rdquo;
                </p>
              </div>

              {/* Gallery Preview */}
              <div className="border-t border-border/20 pt-4 flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Wedding Album</span>
                <div className="flex gap-2">
                  {story.gallery.map((img, i) => (
                    <div key={i} className="h-10 w-10 relative rounded-xl overflow-hidden border border-border/30">
                      <Image src={img} alt="Gallery thumbnail" fill className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Footer */}
      <div className="text-center bg-white border border-border/30 p-12 rounded-[36px] shadow-xs space-y-6 max-w-3xl mx-auto">
        <h3 className="text-2xl md:text-3xl font-heading font-black text-foreground">
          Write Your Own Matrimonial Success Story
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-xl mx-auto">
          Join DFX Nikah today and find a verified partner who aligns with your religious values, career, and lifestyle.
        </p>
        <Link href="/auth/register" className="inline-block">
          <Button className="bg-primary hover:bg-primary/95 text-white text-sm font-bold px-8 py-6 rounded-full shadow-md hover:scale-105 transition-all">
            Start Your Free Journey Today
          </Button>
        </Link>
      </div>

    </div>
  );
}
