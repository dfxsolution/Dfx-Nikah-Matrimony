'use client';

import React from 'react';
import Link from 'next/link';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { ArrowRight, ShieldCheck, Filter, EyeOff, CheckCircle, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="font-sans text-foreground antialiased relative min-h-screen bg-[#fcf9f8]">
      <main className="flex-grow pt-4">
        
        {/* Hero Section (Shares max-w-[1440px] container) */}
        <section className="relative w-full min-h-[85vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image 
              alt="Couple Imagery" 
              fill
              className="object-cover opacity-80" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBj990QqGMBuIdNjjIzWVVomxfqfZXx9fJI7zWUkpnQnQ7zGrRLkvkT3c9XI9JmhWCK5wm408a6T-unRlNJ4id5VL-QcvPZFDAasAsqtqdKY82tryeUqS8JptGi1LW-VB2oDpV8y6MJMs5MdEaFQBmqp0wNAPuwdwt5ZUY6cKHOgTxUtReVYQaXl_fmq-n-_DX8QPk38qT1HEZ5WFzQcynnArws65rZXAs9uaFg6JtauwaLllUdvD4k"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#fcf9f8] via-[#fcf9f8]/40 to-transparent"></div>
          </div>
          
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <span className="font-medium text-sm text-primary tracking-widest uppercase mb-4">Intentional Connection</span>
            <h1 className="font-heading text-5xl md:text-6xl font-bold text-foreground max-w-3xl mb-4 leading-tight tracking-tight">
              Find the half of <br/>your deen
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mb-8">
              Experience a serene, dignified approach to matchmaking. Designed for those seeking a meaningful, lifelong partnership rooted in shared values.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register">
                <Button className="bg-gradient-to-br from-[#ae2f34] to-[#9c4050] text-white font-medium text-sm px-8 py-6 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/success-stories">
                <Button variant="outline" className="bg-card text-foreground font-medium text-sm px-8 py-6 rounded-full border-border hover:border-primary hover:text-primary transition-all shadow-sm">
                  Explore Success Stories
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features (Bento Grid - Shares max-w-[1440px] container) */}
        <section className="py-20 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10">
          <div className="text-center mb-16">
            <h2 className="font-heading text-3xl font-bold text-foreground mb-2">Designed for the Discerning</h2>
            <p className="text-base text-muted-foreground">Quality over quantity, every step of the way.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Large Feature */}
            <div className="md:col-span-2 bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group">
              <div className="relative z-10 w-full md:w-2/3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-2xl font-bold text-foreground mb-4">Uncompromising Verification</h3>
                <p className="text-base text-muted-foreground mb-6">Every profile is manually reviewed and verified through a stringent process, ensuring a secure and authentic environment for your search.</p>
              </div>
              <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700"></div>
            </div>
            
            {/* Small Feature 1 */}
            <div className="bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                <Filter className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-4">Deep Value Matching</h3>
              <p className="text-base text-muted-foreground">Filters that go beyond the surface, focusing on religious practice, life goals, and family dynamics.</p>
            </div>
            
            {/* Small Feature 2 */}
            <div className="bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col relative overflow-hidden group">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                <EyeOff className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-4">Absolute Privacy</h3>
              <p className="text-base text-muted-foreground">Control who sees your photos and details. Reveal yourself only when you feel completely ready and comfortable.</p>
            </div>
            
            {/* Medium Feature */}
            <div className="md:col-span-2 bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col md:flex-row items-center gap-8 relative overflow-hidden group">
              <div className="flex-1">
                <h3 className="font-heading text-2xl font-bold text-foreground mb-4">Curated Discovery</h3>
                <p className="text-base text-muted-foreground mb-6">Step away from mindless swiping. We present a thoughtfully curated daily selection of profiles tailored to your most important criteria.</p>
                <Link href="/matches" className="text-primary font-medium text-sm hover:underline flex items-center gap-1">
                  Learn about our algorithm <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="w-full md:w-1/2 h-48 rounded-xl overflow-hidden relative">
                <Image 
                  alt="Algorithm visualization" 
                  fill
                  className="object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJ_COkCguPXxljlbmCY9IihiLu5uBdUI9z2sOHtTxAq8vVCuHi7negQfylKsiGNI7DIJVJKhBvGWqwF5V1oPtfT_dLQWx5lDY4ncWbEYgBfW27a8BHRpZwmFF_QRguIA9VDpLW9nKmRNKTU_mBmATZiMIrQaHJUPUVoIdE5OCnD01Zk5ML7YIia9dU0pBuVtZu7S7qIiyktdDi2jjiaQa38euI7Xn2BXbdWj8Xt5j01rmXCtftfp6B"
                />
              </div>
            </div>
            
          </div>
        </section>

        {/* Premium Pricing Section (Shares max-w-[1440px] container) */}
        <section className="py-20 bg-muted/50 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 rounded-[32px] my-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNFM0RCREIiIGZpbGwtb3BhY2l0eT0iMC40Ii8+PC9zdmc+')" }}></div>
          
          <div className="relative z-10 text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-xs uppercase tracking-wider mb-4">Invest in your future</span>
            <h2 className="font-heading text-3xl font-bold text-foreground mb-2">Membership Tiers</h2>
            <p className="text-base text-muted-foreground">Simple, transparent pricing for a premium experience.</p>
          </div>
          
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            
            {/* Basic */}
            <div className="bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col border border-transparent hover:border-border transition-colors">
              <h3 className="font-heading text-2xl font-bold text-foreground">Essential</h3>
              <div className="mt-4 mb-6">
                <span className="font-heading text-5xl font-bold text-foreground">Free</span>
              </div>
              <p className="text-base text-muted-foreground mb-8 flex-grow">A dignified starting point to explore the community.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-primary h-5 w-5" /> Browse verified profiles
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-primary h-5 w-5" /> Receive matches
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base opacity-50">
                  <X className="h-5 w-5" /> Unlimited messaging
                </li>
              </ul>
              <Button variant="outline" className="w-full font-medium text-sm py-6 rounded-full">
                Create Free Profile
              </Button>
            </div>
            
            {/* Premium */}
            <div className="bg-card rounded-[24px] p-8 shadow-[0px_20px_40px_rgba(0,0,0,0.08)] flex flex-col border-2 border-primary relative transform md:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-[#ae2f34] to-[#9c4050] text-white px-4 py-1 rounded-full font-medium text-xs">
                Most Popular
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground">Premium</h3>
              <div className="mt-4 mb-6">
                <span className="font-heading text-5xl font-bold text-foreground">$29</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <p className="text-base text-muted-foreground mb-8 flex-grow">Everything you need to connect meaningfully.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-primary h-5 w-5" fill="currentColor" /> Unlimited messaging
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-primary h-5 w-5" fill="currentColor" /> Advanced filtering
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-primary h-5 w-5" fill="currentColor" /> See who liked you
                </li>
              </ul>
              <Button className="w-full bg-gradient-to-br from-[#ae2f34] to-[#9c4050] text-white font-medium text-sm py-6 rounded-full hover:opacity-90 transition-opacity shadow-md">
                Upgrade to Premium
              </Button>
            </div>
            
            {/* Gold */}
            <div className="bg-card rounded-[24px] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.04)] flex flex-col border border-transparent hover:border-amber-300 transition-colors">
              <h3 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
                Gold <ShieldCheck className="text-amber-500 h-6 w-6" fill="currentColor" />
              </h3>
              <div className="mt-4 mb-6">
                <span className="font-heading text-5xl font-bold text-foreground">$49</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <p className="text-base text-muted-foreground mb-8 flex-grow">The ultimate bespoke experience.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-amber-500 h-5 w-5" fill="currentColor" /> All Premium features
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-amber-500 h-5 w-5" fill="currentColor" /> Priority profile placement
                </li>
                <li className="flex items-center gap-3 text-muted-foreground text-base">
                  <CheckCircle className="text-amber-500 h-5 w-5" fill="currentColor" /> Dedicated matchmaker consult
                </li>
              </ul>
              <Button className="w-full bg-gradient-to-br from-[#D4AF37] to-[#F1D37E] text-amber-950 font-medium text-sm py-6 rounded-full hover:opacity-90 transition-opacity shadow-md">
                Explore Gold
              </Button>
            </div>
            
          </div>
        </section>
      </main>
    </div>
  );
}
