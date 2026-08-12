import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { Metadata } from 'next';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SafeImage as Image } from '@/components/ui/safe-image';

export const metadata: Metadata = {
  title: 'Matrimonial Events | DFX Nikah',
  description: 'Participate in exclusive matrimonial events and lectures.',
};

export default function EventsPage() {
  const events = [
    {
      title: "London Muslim Professionals Meet",
      desc: "An upscale, structured networking session for professionals looking for intentional connections. Highly moderated with family representation welcome.",
      date: "Saturday, Oct 12, 2026",
      time: "6:00 PM - 9:00 PM",
      location: "The Ritz, Piccadilly, London",
      fee: "Premium Members Free",
      image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=600&auto=format&fit=crop",
      badge: "In Person"
    },
    {
      title: "Intentional Islamic Marriage Workshop",
      desc: "Interactive lecture by esteemed Islamic educators on building a strong foundation, managing expectations, and finding peace in Nikah.",
      date: "Sunday, Oct 20, 2026",
      time: "2:00 PM - 4:00 PM",
      location: "Online (Zoom Webinar)",
      fee: "Free to Join",
      image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=600&auto=format&fit=crop",
      badge: "Webinar"
    }
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <SectionHeader 
            badge="Matrimonial Meetups"
            title="Matrimonial Events & Workshops"
            description="Participate in exclusive online and in-person professional matrimonial sessions."
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {events.map((evt, idx) => (
          <Card key={idx} className="bg-white border border-border/40 rounded-[32px] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row">
              <div className="w-full sm:w-2/5 h-48 sm:h-auto min-h-[180px] relative">
                <Image 
                  src={evt.image} 
                  alt={evt.title} 
                  fill 
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-primary font-bold text-[10px] uppercase tracking-wide px-3 py-1 rounded-full shadow-xs">
                  {evt.badge}
                </span>
              </div>
              <CardContent className="w-full sm:w-3/5 p-6 space-y-4">
                <h3 className="font-heading font-bold text-base text-foreground leading-snug">{evt.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{evt.desc}</p>
                
                <div className="grid grid-cols-2 gap-y-3 pt-2 text-xs text-muted-foreground border-t border-border/30">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-primary" /> {evt.date}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary" /> {evt.time}</span>
                  <span className="col-span-2 flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" /> {evt.location}</span>
                </div>
              </CardContent>
            </div>

            <div className="p-6 bg-muted/10 border-t border-border/30 flex items-center justify-between">
              <span className="text-xs font-semibold text-primary">{evt.fee}</span>
              <Button className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-semibold px-5 h-10 shadow-sm flex items-center gap-1.5">
                Register Now
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
