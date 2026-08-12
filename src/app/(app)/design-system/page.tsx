import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, Search, Bell, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { mockMatches } from '@/lib/mock/matches';

export default function DesignSystemShowcase() {
  const match = mockMatches[0];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Hero Section */}
      <div className="bg-white border-b shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/10 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-24 relative z-10 text-center">
          <Badge variant="outline" className="mb-6 rounded-full border-primary/20 bg-primary/5 text-primary">
            DFX Nikah Premium Platform
          </Badge>
          <h1 className="text-5xl md:text-6xl font-heading font-bold tracking-tight mb-6 text-foreground">
            Design System <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Showcase</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-sans">
            The visual source of truth. Warm, elegant, luxury, and soft. Completely abandoning the dark SaaS aesthetic in favor of a beautiful matrimonial experience.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 space-y-24">
        
        {/* Section 1: Colors & Foundations */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-heading font-bold border-b pb-4 mb-4">1. Semantic Colors & Backgrounds</h2>
            <p className="text-muted-foreground mb-8">The new color palette strictly avoids dark navy in light mode. It utilizes warm ivories, pure whites, soft corals, and premium golds.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <ColorSwatch name="Background (Warm Ivory)" variable="bg-background" className="bg-background border" />
            <ColorSwatch name="Surface (Pure White)" variable="bg-card" className="bg-card border shadow-sm" />
            <ColorSwatch name="Primary (Coral)" variable="bg-primary" className="bg-primary text-primary-foreground" />
            <ColorSwatch name="Secondary (Soft Pink)" variable="bg-secondary" className="bg-secondary text-secondary-foreground" />
            <ColorSwatch name="Premium (Gold)" variable="bg-premium" className="bg-premium text-premium-foreground" />
            <ColorSwatch name="Muted (Warm Gray)" variable="bg-muted" className="bg-muted text-muted-foreground" />
            <ColorSwatch name="Foreground (Charcoal)" variable="bg-foreground" className="bg-foreground text-background" />
            <ColorSwatch name="Destructive (Rose)" variable="bg-destructive" className="bg-destructive text-destructive-foreground" />
          </div>
        </section>

        {/* Section 2: Elevation System */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-heading font-bold border-b pb-4 mb-4">2. Elevation & Geometry (Rounded-3xl)</h2>
            <p className="text-muted-foreground mb-8">We use large border radii (1.25rem base, 3xl for cards) and a robust shadow system to create floating, spacious UI elements.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-sm">
              <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[160px]">
                <span className="font-semibold text-lg">shadow-sm</span>
                <span className="text-muted-foreground text-sm mt-2">Subtle borders</span>
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[160px]">
                <span className="font-semibold text-lg">shadow-md</span>
                <span className="text-muted-foreground text-sm mt-2">Standard floating cards</span>
              </CardContent>
            </Card>
            <Card className="shadow-lg border-primary/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <Badge variant="premium">Premium</Badge>
              </div>
              <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[160px]">
                <span className="font-semibold text-lg">shadow-lg</span>
                <span className="text-muted-foreground text-sm mt-2">Modals & Popovers</span>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Section 3: Core Components */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-heading font-bold border-b pb-4 mb-4">3. Premium Components</h2>
            <p className="text-muted-foreground mb-8">Base components upgraded with gradients, glows, and soft radii.</p>
          </div>
          
          <div className="space-y-12">
            <div>
              <h3 className="text-xl font-heading font-semibold mb-4">Buttons</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <Button>Primary Gradient</Button>
                <Button variant="premium">Premium Gold</Button>
                <Button variant="secondary">Secondary Solid</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-4">
                <h3 className="text-xl font-heading font-semibold mb-4">Inputs & Forms</h3>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="you@example.com" className="bg-white" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="search">Search Matches</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input id="search" placeholder="Search by location..." className="pl-10 bg-white" />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-heading font-semibold mb-4">Badges & Avatars</h3>
                <div className="flex flex-wrap gap-6 items-center">
                  <Avatar className="h-16 w-16 shadow-md border-2 border-white">
                    <AvatarImage src={match.avatar} />
                    <AvatarFallback>ZI</AvatarFallback>
                  </Avatar>
                  <div className="space-y-2 flex flex-col items-start">
                    <Badge>New Match</Badge>
                    <Badge variant="premium">Verified Profile</Badge>
                    <Badge variant="secondary">Online</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Complex Widgets (Match Cards) */}
        <section className="space-y-8">
          <div>
            <h2 className="text-3xl font-heading font-bold border-b pb-4 mb-4">4. Live Component Previews</h2>
            <p className="text-muted-foreground mb-8">How these tokens come together to create realistic, photo-first matrimonial widgets.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Match Card Preview */}
            <div className="col-span-1">
              <Card className="overflow-hidden group hover:shadow-hover transition-all duration-300">
                <div className="relative h-72 w-full overflow-hidden">
                  <img src={match.avatar} alt={match.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Badge variant="premium" className="bg-amber-400/90 text-black border-none backdrop-blur-md">Premium</Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-2xl font-heading font-bold">{match.name}, {match.age}</h3>
                    <div className="flex items-center text-white/80 text-sm mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {typeof match.location === 'object' ? `${match.location.city}, ${match.location.country}` : match.location}
                    </div>
                  </div>
                </div>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Briefcase className="w-4 h-4 mr-2" />
                      {match.profession}
                    </div>
                    <div className="flex items-center text-primary font-medium">
                      <Heart className="w-4 h-4 mr-1 fill-primary" />
                      {match.compatibilityScore}% Match
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {match.about}
                  </p>
                </CardContent>
                <CardFooter className="p-5 pt-0 flex gap-3">
                  <Button className="w-full shadow-glow-primary">Send Interest</Button>
                </CardFooter>
              </Card>
            </div>

            {/* Notifications Preview */}
            <div className="col-span-1 md:col-span-2 space-y-6">
              <Card className="p-6">
                <h3 className="text-xl font-heading font-semibold mb-6 flex items-center">
                  <Bell className="w-5 h-5 mr-2 text-primary" />
                  Notification Center
                </h3>
                <div className="space-y-4">
                  {[1, 2, 3].map((_, i) => (
                    <div key={i} className={`flex items-start p-4 rounded-2xl transition-colors ${i === 0 ? 'bg-primary/5 border border-primary/10' : 'hover:bg-muted/50'}`}>
                      <Avatar className="h-12 w-12 mr-4">
                        <AvatarImage src={mockMatches[i].avatar} />
                      </Avatar>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground text-sm">New Interest Received</h4>
                        <p className="text-muted-foreground text-sm mt-1">{mockMatches[i].name} has sent you an interest.</p>
                        <p className="text-xs text-muted-foreground/70 mt-2">10 mins ago</p>
                      </div>
                      <Button variant="outline" size="sm">View</Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}

function ColorSwatch({ name, variable, className }: { name: string, variable: string, className?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={`h-24 w-full rounded-2xl flex items-end p-3 ${className}`}>
        <span className="text-xs font-mono opacity-70">var(--{variable.replace('bg-', '')})</span>
      </div>
      <div className="text-sm font-medium">{name}</div>
    </div>
  );
}
