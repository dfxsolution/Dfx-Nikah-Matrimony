'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, MessageSquare, HelpCircle } from 'lucide-react';

export default function ContactPage() {
  const faqs = [
    {
      q: "How does identity verification work on DFX Nikah?",
      a: "Every member submits a government-issued photo ID during onboarding. Our security team manually verifies your ID against your profile photo before issuing the green verified badge."
    },
    {
      q: "Can I involve my Wali or parent in my conversations?",
      a: "Yes! You can add your Wali's email address in settings. Your Wali will automatically receive optional CC copy updates or conversation digests to ensure complete transparency."
    },
    {
      q: "Are my photos visible to everyone publicly?",
      a: "No. You can toggle Stealth Photo Privacy at any time. This allows you to blur your photos and reveal them only to profiles you explicitly approve."
    },
    {
      q: "What is the difference between Premium and Gold plans?",
      a: "Premium unlocks unlimited messaging and advanced filters. Gold adds a dedicated personal Matchmaking Advisor and priority feed spotlight."
    }
  ];

  return (
    <div className="bg-[#fcf9f8] min-h-screen py-16 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 space-y-24">
      
      {/* Page Header */}
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-4 py-1.5 rounded-full inline-block">
          Support & Advice
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-foreground tracking-tight leading-tight">
          We Are Here to Support You
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Have a question about verification, pricing, Wali involvement, or safety guidelines? Get in touch with our team.
        </p>
      </div>

      {/* Grid: Support Form & Direct Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto items-start">
        
        {/* Support Form (Col 7) */}
        <div className="lg:col-span-7 bg-white p-8 lg:p-12 rounded-[36px] border border-border/30 shadow-xs space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-heading font-black text-foreground">Send Us a Message</h2>
            <p className="text-muted-foreground text-xs">Our response team typically replies within 2–4 business hours.</p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Full Name</label>
              <Input placeholder="e.g. Tariq Ahmad" className="rounded-full bg-[#fcf9f8] border-border/60 h-11 text-xs" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Email Address</label>
              <Input type="email" placeholder="e.g. tariq@gmail.com" className="rounded-full bg-[#fcf9f8] border-border/60 h-11 text-xs" />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Topic / Category</label>
              <select className="w-full rounded-full bg-[#fcf9f8] border border-border/60 h-11 text-xs px-4 text-foreground outline-none">
                <option value="general">General Support</option>
                <option value="verification">Identity Verification Question</option>
                <option value="billing">Pricing & Billing</option>
                <option value="wali">Wali & Family Assistance</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Your Message</label>
              <textarea 
                placeholder="How can we assist your matrimonial journey?" 
                className="w-full rounded-2xl bg-[#fcf9f8] border border-border/60 text-xs min-h-[130px] p-4 outline-none focus:border-primary"
              />
            </div>

            <Button className="w-full bg-primary hover:bg-primary/95 text-white rounded-full py-6 text-xs font-bold shadow-md hover:scale-101 transition-all">
              Send Message
            </Button>
          </form>
        </div>

        {/* Direct Channels & Live Chat Placeholder (Col 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Email Support Card */}
          <div className="bg-white p-8 rounded-[32px] border border-border/30 shadow-xs space-y-4">
            <div className="h-10 w-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="font-heading font-bold text-lg text-foreground">Direct Email Support</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Reach our London & Dubai support desks directly for urgent inquiries or safety reports.
            </p>
            <a href="mailto:support@dfxnikah.com" className="text-primary font-bold text-xs hover:underline block pt-1">
              support@dfxnikah.com
            </a>
          </div>

          {/* Live Chat Indicator / Placeholder */}
          <div className="bg-gradient-to-br from-primary/5 to-amber-500/5 p-8 rounded-[32px] border border-primary/10 shadow-xs space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-2xl bg-primary text-white flex items-center justify-center">
                <MessageSquare className="h-5 w-5" />
              </div>
              <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Support Online
              </span>
            </div>

            <h3 className="font-heading font-bold text-lg text-foreground">Instant Concierge Chat</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Gold members receive 24/7 dedicated Whatsapp & Live Chat concierge support with our matchmaking team.
            </p>
            <div className="pt-2">
              <Button variant="outline" className="w-full rounded-full text-xs font-bold border-primary/30 text-primary hover:bg-primary/5">
                Launch Live Chat Assistant
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* Frequently Asked Questions Grid */}
      <div className="space-y-10 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-heading font-black text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-sm">
            Quick answers to common questions about DFX Nikah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, idx) => (
            <div key={idx} className="bg-white p-6 rounded-[28px] border border-border/30 shadow-xs space-y-3">
              <h3 className="font-heading font-bold text-sm text-foreground flex items-start gap-2">
                <HelpCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                {faq.q}
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed pl-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
