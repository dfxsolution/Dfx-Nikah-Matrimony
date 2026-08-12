import { DashboardLayout } from '@/components/shared/layouts/DashboardLayout';
import { SectionHeader, MatchCard } from '@/components/shared/NikahComponentSystem';
import { mockMatches } from '@/lib/mock/matches';
import { Metadata } from 'next';
import { 
  Sparkles, 
  Search, 
  Sliders, 
  MapPin, 
  UserCheck, 
  Smile,
  Compass
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const metadata: Metadata = {
  title: 'AI Discover | DFX Nikah',
  description: 'AI-assisted Muslim matrimonial discovery.',
};

export default function DiscoverPage() {
  // Let's grab all mock matches
  const profiles = mockMatches;

  return (
    <DashboardLayout>
      <div className="space-y-10 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <SectionHeader 
              badge="Intelligent Matchmaking"
              title="AI Match Discovery"
              description="Navigate compatibility recommendations powered by smart Islamic values analysis."
            />
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white border border-border/40 p-4 rounded-3xl shadow-sm flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by city, keyword, or career..." 
              className="pl-10 bg-[#FCF9F7] border-transparent focus-visible:ring-1 focus-visible:ring-primary h-11 rounded-2xl text-xs w-full"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <Button variant="outline" className="flex-1 md:flex-initial rounded-2xl h-11 border-border/60 hover:bg-[#FCF9F7] text-xs font-semibold px-4 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-primary" />
              Sect: Sunni
            </Button>
            <Button variant="outline" className="flex-1 md:flex-initial rounded-2xl h-11 border-border/60 hover:bg-[#FCF9F7] text-xs font-semibold px-4 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Location
            </Button>
            <Button className="flex-1 md:flex-initial bg-primary hover:opacity-95 text-white rounded-2xl h-11 text-xs font-semibold px-6 shadow-sm flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Apply AI Filters
            </Button>
          </div>
        </div>

        {/* Grid of Large Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {profiles.map((profile) => (
            <MatchCard key={profile.id} profile={profile} />
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
