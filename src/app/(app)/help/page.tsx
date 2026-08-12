'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  ShieldCheck, 
  CheckCircle2,
  BookOpen,
  Sliders,
  Crown,
  Lock,
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  PlusCircle,
  Clock,
  CheckCircle,
  FileText,
  AlertCircle,
  X,
  Heart
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

// Types
type CategoryId = 'all' | 'verification' | 'privacy' | 'success-stories' | 'matches' | 'messaging' | 'premium' | 'safety';

interface HelpArticle {
  id: string;
  categoryId: CategoryId;
  categoryName: string;
  title: string;
  summary: string;
  readTime: string;
  icon: React.ElementType;
  sections: {
    heading: string;
    content: string;
    bullets?: string[];
  }[];
}

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  status: 'In Progress' | 'Resolved' | 'Pending Review';
  date: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
}

// Articles Dataset
const HELP_ARTICLES: HelpArticle[] = [
  {
    id: 'verification-process',
    categoryId: 'verification',
    categoryName: 'Matrimonial Verification',
    title: 'How Profile Verification Works on DFX Nikah',
    summary: 'Learn how our moderation team verifies profile identities, government IDs, and selfie checks to maintain a high-trust matrimonial community.',
    readTime: '3 min read',
    icon: CheckCircle2,
    sections: [
      {
        heading: 'Overview of Identity Verification',
        content: 'DFX Nikah prioritizes safety and authenticity. To ensure all members are genuine Muslim singles, every profile undergoes automated and human identity checks before receiving the Verified Badge.'
      },
      {
        heading: 'Step-by-Step Verification Steps',
        content: 'You can verify your profile in 3 simple steps from your Account Settings:',
        bullets: [
          'Upload a government-issued photo ID (Passport, National ID, or Driver’s License).',
          'Take a real-time liveness selfie scan for biometric facial matching.',
          'Our compliance team reviews your submission within 2 to 24 hours.'
        ]
      },
      {
        heading: 'Privacy & Document Security',
        content: 'Your identity documents are encrypted end-to-end using bank-grade AES-256 encryption. Submitted documents are never visible to other members or stored permanently after verification is complete.'
      }
    ]
  },
  {
    id: 'stealth-privacy',
    categoryId: 'privacy',
    categoryName: 'Privacy & Stealth Options',
    title: 'Configuring Stealth Mode & Photo Gallery Controls',
    summary: 'Understand photo blurring, stealth browsing, and how to grant or revoke photo access permissions for specific matches.',
    readTime: '4 min read',
    icon: ShieldCheck,
    sections: [
      {
        heading: 'Stealth Photo Privacy',
        content: 'DFX Nikah gives you full ownership of your photos. You can choose to blur your public photos so they are only unlocked for matches you explicitly approve.'
      },
      {
        heading: 'Stealth Browsing Mode',
        content: 'Gold members can browse profiles silently without appearing in the "Recently Viewed" list of other profiles.',
        bullets: [
          'Toggle Stealth Mode anytime under Settings > Privacy & Security.',
          'Your profile remains hidden from public search results while in Stealth Mode.',
          'You retain full ability to send likes and initiate conversations.'
        ]
      },
      {
        heading: 'Managing Photo Access Requests',
        content: 'When a match requests to view your unblurred photos, you will receive an instant notification. You can approve or revoke access at any time from the chat header or profile page.'
      }
    ]
  },
  {
    id: 'success-stories-submitting',
    categoryId: 'success-stories',
    categoryName: 'Success Stories & Nikah Registration',
    title: 'How to Register & Share Your Nikah Success Story',
    summary: 'Guidelines for newly wedded couples on submitting their matrimonial success story, photo consent, and claiming DFX Nikah gift packages.',
    readTime: '3 min read',
    icon: Heart,
    sections: [
      {
        heading: 'Celebrating Your Matrimonial Journey',
        content: 'Alhamdulillah! If you met your spouse on DFX Nikah, we would be honored to celebrate your union and inspire others in our community.'
      },
      {
        heading: 'Submission & Privacy Choices',
        content: 'You can choose how much detail you wish to share:',
        bullets: [
          'Public Spotlight: Full names, photos, and matrimonial timeline published on the Success Stories hub.',
          'Anonymous Feature: First names and location only with blurred photos.',
          'Private Registry: Record your Nikah with DFX Nikah privately without public display.'
        ]
      },
      {
        heading: 'Matrimonial Gift Package',
        content: 'Verified couples who register their Nikah receive an official DFX Nikah Matrimonial Gift Hamper and a 1-year complimentary subscription for family members.'
      }
    ]
  },
  {
    id: 'deencompatibility-explained',
    categoryId: 'matches',
    categoryName: 'Matches & Preferences',
    title: 'Understanding Deen & Lifestyle Compatibility Scores',
    summary: 'How DFX Nikah calculates religious practice, prayer frequency, lifestyle goals, and family values alignment.',
    readTime: '5 min read',
    icon: Sliders,
    sections: [
      {
        heading: 'The DFX Compatibility Algorithm',
        content: 'Our matching algorithm goes beyond surface traits to evaluate deep religious and lifestyle alignment across 5 core pillars:'
      },
      {
        heading: 'Core Compatibility Pillars',
        content: 'Each match score reflects alignment in:',
        bullets: [
          'Deen Practices: Prayer frequency, Quran recitation, and fasting consistency.',
          'Family & Wali Involvement: Expectations regarding family introduction timelines.',
          'Career & Life Goals: Future relocation plans, working preferences, and household values.',
          'Cultural & Language Background: Ethnicity, mother tongue, and regional heritage.',
          'Age & Location Radius: Distance boundaries and age preferences.'
        ]
      }
    ]
  },
  {
    id: 'messaging-guidelines',
    categoryId: 'messaging',
    categoryName: 'Messaging & Intent',
    title: 'Messaging Rules, Respectful Communication & Wali Options',
    summary: 'Best practices for initiating intentional matrimonial conversations, chat safety rules, and involving guardians.',
    readTime: '4 min read',
    icon: MessageSquare,
    sections: [
      {
        heading: 'Intentional Conversation Standards',
        content: 'DFX Nikah is designed exclusively for serious matrimonial intentions. Flirting, casual dating talk, or disrespectful behavior violates our community guidelines.'
      },
      {
        heading: 'Guardian (Wali) Chat Inclusion',
        content: 'Members have the option to add their Wali or a family representative directly into chat conversations for transparency and comfort.',
        bullets: [
          'Enable Wali CC in Settings > Matrimonial Guardian Settings.',
          'Your Wali receives email notifications of new messages.',
          'Wali representatives can view conversation threads in read-only mode.'
        ]
      }
    ]
  },
  {
    id: 'premium-gold-faq',
    categoryId: 'premium',
    categoryName: 'Premium & Billing',
    title: 'DFX Premium Gold: Features, Billing & Instant Cancellation',
    summary: 'Everything you need to know about Gold membership benefits, direct messaging, subscription billing, and instant cancellation.',
    readTime: '3 min read',
    icon: Crown,
    sections: [
      {
        heading: 'Gold Membership Benefits',
        content: 'Gold members enjoy unrestricted matchmaking capabilities including unlimited messaging, viewing who liked your profile, stealth photo privacy, and AI Deen analysis.'
      },
      {
        heading: 'Billing & Auto-Renewal',
        content: 'Subscriptions renew monthly or annually based on your chosen plan. All transactions are securely processed via Stripe.'
      },
      {
        heading: 'How to Cancel Your Subscription',
        content: 'You can cancel auto-renewal at any time with 1 click under Account Settings > Subscription. Your premium access remains active until the end of your paid billing period.'
      }
    ]
  },
  {
    id: 'reporting-blocking',
    categoryId: 'safety',
    categoryName: 'Safety & Account Settings',
    title: 'Reporting Accounts, Safety Guidelines & Account Blocking',
    summary: 'How to report suspicious profiles, block unwanted communications, and keep your matrimonial journey secure.',
    readTime: '3 min read',
    icon: Lock,
    sections: [
      {
        heading: '24/7 Moderation & Safety Checks',
        content: 'Our safety team monitors community activity around the clock. If you encounter inappropriate messages, fake profiles, or harassment, report the profile immediately.'
      },
      {
        heading: 'Blocking & Unmatching',
        content: 'Blocking a user immediately severs all communication, hides your profile from their view, and removes the conversation thread.',
        bullets: [
          'Click the 3 dots (...) in the top right of any chat or profile page.',
          'Select "Block & Report Profile".',
          'Provide a brief description for our moderation team to investigate.'
        ]
      }
    ]
  }
];

function HelpContent() {
  const searchParams = useSearchParams();
  const initialArticleId = searchParams.get('article');
  const initialCategoryId = (searchParams.get('category') as CategoryId) || 'all';

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>(initialCategoryId);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(initialArticleId);
  const [activeTab, setActiveTab] = useState<'articles' | 'tickets'>('articles');
  
  // Article feedback state
  const [articleFeedback, setArticleFeedback] = useState<Record<string, 'yes' | 'no'>>({});
  
  // Support Request Modal State
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Matrimonial Verification');
  const [ticketPriority, setTicketPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketSuccessMessage, setTicketSuccessMessage] = useState<string | null>(null);

  // Tickets List
  const [tickets, setTickets] = useState<SupportTicket[]>([
    {
      id: 'DFX-1084',
      subject: 'Identity Verification Status Update',
      category: 'Matrimonial Verification',
      status: 'In Progress',
      date: 'Aug 10, 2026',
      description: 'Submitted photo ID for verification 12 hours ago. Checking status.',
      priority: 'Medium'
    },
    {
      id: 'DFX-1012',
      subject: 'Stealth Photo Privacy Settings Question',
      category: 'Privacy & Stealth Options',
      status: 'Resolved',
      date: 'Jul 28, 2026',
      description: 'How to revoke unblurred photo permission after unmatching.',
      priority: 'Low'
    }
  ]);

  // Categories config
  const categories: { id: CategoryId; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All Support Topics', icon: HelpCircle },
    { id: 'verification', label: 'Verification', icon: CheckCircle2 },
    { id: 'privacy', label: 'Privacy & Stealth', icon: ShieldCheck },
    { id: 'success-stories', label: 'Success Stories', icon: Heart },
    { id: 'matches', label: 'Matches & Preferences', icon: Sliders },
    { id: 'messaging', label: 'Messaging & Intent', icon: MessageSquare },
    { id: 'premium', label: 'Premium & Billing', icon: Crown },
    { id: 'safety', label: 'Safety & Settings', icon: Lock },
  ];

  // Filtered Articles
  const filteredArticles = useMemo(() => {
    return HELP_ARTICLES.filter((article) => {
      const matchesCategory = activeCategory === 'all' || article.categoryId === activeCategory;
      const matchesSearch = 
        searchQuery.trim() === '' ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Active Article
  const currentArticle = useMemo(() => {
    return HELP_ARTICLES.find(a => a.id === selectedArticleId) || null;
  }, [selectedArticleId]);

  // Ticket Submission
  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketDescription) return;

    const newTicket: SupportTicket = {
      id: `DFX-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: ticketSubject,
      category: ticketCategory,
      status: 'In Progress',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      description: ticketDescription,
      priority: ticketPriority
    };

    setTickets([newTicket, ...tickets]);
    setTicketSuccessMessage(`Ticket #${newTicket.id} successfully created! Our support team will respond shortly.`);
    setTicketSubject('');
    setTicketDescription('');

    setTimeout(() => {
      setIsTicketModalOpen(false);
      setTicketSuccessMessage(null);
      setActiveTab('tickets');
    }, 1500);
  };

  return (
    <div className="space-y-6 pb-12 w-full max-w-5xl mx-auto font-sans">
      
      {/* 1. ARTICLE DETAIL READER VIEW */}
      {currentArticle ? (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Breadcrumbs & Back Button */}
          <div className="flex items-center justify-between border-b border-border/40 pb-4">
            <button 
              onClick={() => setSelectedArticleId(null)} 
              className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:text-primary/80 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Help Center
            </button>

            <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
              <span>Help Center</span>
              <span>/</span>
              <span className="text-foreground font-semibold">{currentArticle.categoryName}</span>
            </div>
          </div>

          {/* Article Header */}
          <div className="bg-white rounded-3xl border border-border/40 p-6 md:p-8 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
              <currentArticle.icon className="h-4 w-4" />
              <span>{currentArticle.categoryName}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground font-medium">{currentArticle.readTime}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-heading font-black text-foreground tracking-tight">
              {currentArticle.title}
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed">
              {currentArticle.summary}
            </p>
          </div>

          {/* Article Content Sections */}
          <div className="bg-white rounded-3xl border border-border/40 p-6 md:p-8 space-y-6 shadow-xs">
            {currentArticle.sections.map((section, idx) => (
              <div key={idx} className="space-y-3 border-b border-border/20 last:border-0 pb-6 last:pb-0">
                <h2 className="text-lg font-heading font-bold text-foreground">
                  {section.heading}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {section.content}
                </p>
                {section.bullets && (
                  <ul className="space-y-2 pt-1 pl-4">
                    {section.bullets.map((bullet, bidx) => (
                      <li key={bidx} className="text-xs sm:text-sm text-foreground flex items-start gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {/* Helpful Feedback Box */}
            <div className="pt-6 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#FCF9F7] p-5 rounded-2xl">
              <span className="text-xs font-bold text-foreground">Was this article helpful?</span>
              
              {articleFeedback[currentArticle.id] ? (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Thank you for your feedback!
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={() => setArticleFeedback({ ...articleFeedback, [currentArticle.id]: 'yes' })} 
                    variant="outline" 
                    size="sm" 
                    className="h-8 rounded-full text-xs gap-1.5 border-border/60 hover:bg-emerald-500/10 hover:text-emerald-700"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> Yes
                  </Button>
                  <Button 
                    onClick={() => setArticleFeedback({ ...articleFeedback, [currentArticle.id]: 'no' })} 
                    variant="outline" 
                    size="sm" 
                    className="h-8 rounded-full text-xs gap-1.5 border-border/60 hover:bg-rose-500/10 hover:text-rose-700"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" /> No
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Still Need Help Banner */}
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/10 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="font-heading font-bold text-sm text-foreground">Still need assistance with this topic?</h3>
              <p className="text-xs text-muted-foreground">Our 24/7 matrimonial support team is available to help resolve your inquiry.</p>
            </div>
            <Button 
              onClick={() => setIsTicketModalOpen(true)} 
              className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-6 h-10 shadow-sm shrink-0"
            >
              Submit Support Request
            </Button>
          </div>
        </div>
      ) : (
        /* 2. MAIN HELP CENTER DASHBOARD VIEW */
        <div className="space-y-6">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <SectionHeader 
              badge="Matrimonial Support Hub"
              title="Help & Support Center"
              description="Find answers to product questions, profile verification guides, privacy settings, and contact support."
            />

            {/* Navigation Tabs (Articles vs My Tickets) */}
            <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-full border border-border/30 shrink-0 self-start md:self-auto">
              <button
                onClick={() => setActiveTab('articles')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'articles'
                    ? 'bg-white text-primary shadow-xs font-black'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Help Articles
              </button>
              <button
                onClick={() => setActiveTab('tickets')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'tickets'
                    ? 'bg-white text-primary shadow-xs font-black'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>My Requests</span>
                <Badge className="bg-primary text-white text-[10px] px-1.5 py-0 rounded-full h-4 min-w-[16px]">
                  {tickets.length}
                </Badge>
              </button>
            </div>
          </div>

          {activeTab === 'articles' ? (
            <div className="space-y-6">
              
              {/* Contextual Search Input */}
              <div className="relative max-w-2xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="How can we help you? Search verification, photo privacy, likes, gold membership..."
                  className="pl-11 pr-10 h-12 bg-white border border-border/40 focus:border-primary/50 rounded-2xl text-xs sm:text-sm shadow-xs"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                        isActive
                          ? 'bg-primary text-white border-primary shadow-xs'
                          : 'bg-white text-muted-foreground border-border/40 hover:bg-[#FCF9F7] hover:text-foreground'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Featured Category Cards (When no search active) */}
              {!searchQuery && activeCategory === 'all' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {HELP_ARTICLES.slice(0, 3).map((article) => {
                    const Icon = article.icon;
                    return (
                      <Card key={article.id} className="bg-white border border-border/40 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
                        <CardContent className="p-5 space-y-3">
                          <div className="h-10 w-10 rounded-2xl bg-[#FCF9F7] flex items-center justify-center text-primary shrink-0 border border-primary/10">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">{article.categoryName}</span>
                            <h3 className="font-heading font-bold text-sm text-foreground">{article.title}</h3>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{article.summary}</p>
                        </CardContent>
                        <div className="p-3.5 bg-muted/10 border-t border-border/20">
                          <Button 
                            onClick={() => setSelectedArticleId(article.id)}
                            variant="ghost" 
                            className="w-full text-xs font-bold text-primary hover:bg-[#FCF9F7] rounded-full h-8"
                          >
                            Read Article &rarr;
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}

              {/* Article List Header */}
              <div className="flex items-center justify-between border-b border-border/30 pb-2">
                <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span>
                    {searchQuery ? `Search Results (${filteredArticles.length})` : 'All Support Articles'}
                  </span>
                </h3>
              </div>

              {/* Articles Grid */}
              {filteredArticles.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-3xl border border-border/30 p-8 space-y-3">
                  <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto" />
                  <h4 className="font-heading font-bold text-base text-foreground">No support articles found</h4>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    We couldn&apos;t find an article matching &quot;{searchQuery}&quot;. You can submit a direct support request below.
                  </p>
                  <Button 
                    onClick={() => setIsTicketModalOpen(true)}
                    className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-6 h-9"
                  >
                    Submit Support Request
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredArticles.map((article) => {
                    const Icon = article.icon;
                    return (
                      <div 
                        key={article.id}
                        onClick={() => setSelectedArticleId(article.id)}
                        className="bg-white border border-border/40 hover:border-primary/30 rounded-2xl p-4 sm:p-5 flex items-start gap-4 cursor-pointer hover:shadow-sm transition-all group"
                      >
                        <div className="h-9 w-9 rounded-xl bg-[#FCF9F7] flex items-center justify-center text-primary shrink-0 border border-primary/10 group-hover:scale-105 transition-transform">
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{article.categoryName}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">{article.readTime}</span>
                          </div>
                          <h4 className="font-heading font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                            {article.title}
                          </h4>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Contact Support Banner */}
              <div className="bg-gradient-to-br from-primary/5 via-white to-amber-500/5 border border-primary/15 rounded-3xl p-6 md:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 shadow-xs">
                <div className="space-y-1.5">
                  <h3 className="font-heading font-bold text-base sm:text-lg text-foreground flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Need to contact 24/7 support?
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                    Our matrimonial moderation team is ready to assist with account verification, safety reports, photo privacy, or billing inquiries.
                  </p>
                </div>
                <Button 
                  onClick={() => setIsTicketModalOpen(true)}
                  className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-6 h-11 shadow-sm shrink-0"
                >
                  Submit Support Request
                </Button>
              </div>
            </div>
          ) : (
            /* 3. MY SUPPORT REQUESTS TAB */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border/30 pb-3">
                <h3 className="font-heading font-bold text-base text-foreground flex items-center gap-2">
                  <Clock className="h-4.5 w-4.5 text-primary" />
                  <span>My Support Requests ({tickets.length})</span>
                </h3>
                <Button 
                  onClick={() => setIsTicketModalOpen(true)}
                  size="sm"
                  className="bg-primary text-white rounded-full text-xs font-bold gap-1.5 h-8 px-4"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> New Request
                </Button>
              </div>

              {tickets.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-3xl border border-border/30 p-8 space-y-3">
                  <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
                  <h4 className="font-heading font-bold text-base text-foreground">No active support requests</h4>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    You have no pending support tickets. If you need help, submit a request to our 24/7 team.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="bg-white border border-border/40 rounded-2xl p-5 space-y-3 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/20 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-black text-primary bg-primary/10 px-2.5 py-1 rounded-md">{t.id}</span>
                          <h4 className="font-heading font-bold text-sm text-foreground">{t.subject}</h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={
                              t.status === 'Resolved'
                                ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 text-[10px] font-bold'
                                : 'bg-amber-500/10 text-amber-700 border-amber-500/20 text-[10px] font-bold'
                            }
                          >
                            {t.status}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground font-semibold">{t.date}</span>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>

                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                        <span>Category: <strong className="text-foreground">{t.category}</strong></span>
                        <span>Priority: <strong className="text-foreground">{t.priority}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. SUBMIT SUPPORT REQUEST MODAL */}
      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] border border-border/40 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/20 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <h3 className="font-heading font-black text-lg text-foreground">Submit Support Request</h3>
              </div>
              <button 
                onClick={() => setIsTicketModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {ticketSuccessMessage ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 p-4 rounded-2xl text-xs font-bold text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
                <p>{ticketSuccessMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">Category</label>
                  <select
                    value={ticketCategory}
                    onChange={(e) => setTicketCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-border/40 rounded-xl font-semibold text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="Matrimonial Verification">Matrimonial Verification</option>
                    <option value="Privacy & Stealth Options">Privacy & Stealth Options</option>
                    <option value="Matches & Preferences">Matches & Preferences</option>
                    <option value="Messaging & Intent">Messaging & Intent</option>
                    <option value="Premium & Billing">Premium & Billing</option>
                    <option value="Safety & Account Settings">Safety & Account Settings</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">Subject</label>
                  <Input
                    required
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder="Brief summary of your inquiry..."
                    className="h-10 text-xs rounded-xl border-border/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">Priority Level</label>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High'] as const).map((p) => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setTicketPriority(p)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          ticketPriority === p
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-muted-foreground border-border/40 hover:bg-muted'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-foreground block">Describe your issue in detail</label>
                  <textarea
                    required
                    rows={4}
                    value={ticketDescription}
                    onChange={(e) => setTicketDescription(e.target.value)}
                    placeholder="Provide details to help our support team resolve your request..."
                    className="w-full p-3 bg-white border border-border/40 rounded-xl font-medium text-foreground focus:outline-none focus:border-primary text-xs resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-border/20">
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => setIsTicketModalOpen(false)}
                    className="rounded-full text-xs font-bold border-border/60 h-10 px-5"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-primary text-white rounded-full text-xs font-bold h-10 px-6 shadow-sm"
                  >
                    Submit Request
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default function HelpPage() {
  return (
    <Suspense fallback={
      <div className="p-8 text-center text-xs text-muted-foreground font-semibold">
        Loading Help & Support Center...
      </div>
    }>
      <HelpContent />
    </Suspense>
  );
}
