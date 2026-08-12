'use client';

import React from 'react';
import Link from 'next/link';
import { Quote } from 'lucide-react';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Branding/Testimonial (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 bg-primary/5 flex-col justify-between p-12 border-r border-border relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')]" />
        
        <div className="relative z-10">
          <Link href="/" className="font-heading font-bold text-3xl text-primary">
            DFX
          </Link>
          <p className="mt-4 text-lg text-muted-foreground max-w-md">
            The world&apos;s most trusted premium Islamic matrimonial platform.
          </p>
        </div>
        
        <div className="relative z-10 bg-card/80 backdrop-blur-md p-8 rounded-premium border border-border shadow-md">
          <Quote className="h-8 w-8 text-primary mb-4 opacity-50" />
          <blockquote className="space-y-4">
            <p className="text-lg font-medium text-foreground">
              &quot;We met on DFX and it felt like it was written. The focus on privacy and family involvement made the entire process so respectful.&quot;
            </p>
            <footer className="text-sm">
              <div className="font-semibold">— Sarah & Ahmed</div>
              <div className="text-muted-foreground mt-1">Married 2025</div>
            </footer>
          </blockquote>
        </div>
      </div>
      
      {/* Right side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="font-heading font-bold text-3xl text-primary">
              DFX
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
