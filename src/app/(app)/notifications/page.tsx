'use client';

import React from 'react';
import { useNotifications, useMarkNotificationRead } from '@/features/notifications/hooks/useNotificationQueries';
import { useNotificationStore } from '@/features/notifications/store/useNotificationStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bell, Heart, Check, Sparkles, MessageCircle, ShieldCheck, CheckCheck, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function NotificationsPage() {
  const { isLoading } = useNotifications();
  const notifications = useNotificationStore(state => state.notifications);
  const markAsReadMutation = useMarkNotificationRead();
  const markAllAsRead = useNotificationStore(state => state.markAllAsRead);

  const getIcon = (type: string) => {
    switch(type) {
      case 'INTEREST_RECEIVED': 
        return <Heart className="h-4 w-4 text-rose-500 fill-current" />;
      case 'INTEREST_ACCEPTED': 
        return <Check className="h-4 w-4 text-emerald-500 stroke-[3px]" />;
      case 'SYSTEM_ANNOUNCEMENT': 
        return <Sparkles className="h-4 w-4 text-amber-500 fill-current" />;
      case 'MESSAGE_RECEIVED': 
        return <MessageCircle className="h-4 w-4 text-blue-500 fill-current" />;
      case 'VERIFICATION_APPROVED': 
        return <ShieldCheck className="h-4 w-4 text-emerald-500" />;
      default: 
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  const handleMarkAll = () => {
    markAllAsRead();
  };

  const renderList = (filterType: 'all' | 'unread' | 'system') => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-[24px]" />
          ))}
        </div>
      );
    }

    let filtered = notifications;
    if (filterType === 'unread') filtered = notifications.filter(n => !n.isRead);
    if (filterType === 'system') filtered = notifications.filter(n => n.type.includes('SYSTEM') || n.type.includes('PAYMENT'));

    if (filtered.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-border/40 rounded-[28px] bg-white shadow-xs h-[40vh]">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4 border border-border/10">
            <Bell className="h-8 w-8 text-muted-foreground opacity-55" />
          </div>
          <h3 className="text-lg font-black font-heading mb-2">You&apos;re all caught up!</h3>
          <p className="text-xs text-muted-foreground">No new notifications in this section.</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {filtered.map(notification => (
          <Card 
            key={notification.id} 
            className={`p-5 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start transition-all duration-200 rounded-[28px] border shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
              !notification.isRead 
                ? 'bg-primary/[0.03] border-l-4 border-l-primary border-y-border/40 border-r-border/40 pl-4 sm:pl-6' 
                : 'bg-white/80 border-border/40'
            }`}
          >
            <div className="shrink-0 relative">
              {notification.actor?.avatar ? (
                <Avatar className="h-12 w-12 border border-border/40">
                  <AvatarImage src={notification.actor.avatar} alt="Actor" className="object-cover" />
                  <AvatarFallback>{notification.actor.name[0]}</AvatarFallback>
                </Avatar>
              ) : (
                <div className="h-12 w-12 rounded-full bg-[#FCF9F7] flex items-center justify-center border border-border/20 text-primary">
                  {getIcon(notification.type)}
                </div>
              )}
              {notification.actor && (
                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white flex items-center justify-center border border-border/10 shadow-xs">
                   {getIcon(notification.type)}
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                <h3 className={`text-base leading-tight text-foreground flex items-center gap-2 ${!notification.isRead ? 'font-black' : 'font-bold'}`}>
                  {notification.title}
                  {!notification.isRead && (
                    <span className="h-2 w-2 rounded-full bg-primary inline-block shrink-0" />
                  )}
                </h3>
                <span className="text-[10px] font-semibold text-muted-foreground shrink-0 whitespace-nowrap">
                  {new Date(notification.timestamp).toLocaleDateString()} • {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                {notification.description}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {notification.actions?.map(action => (
                  <Link key={action.label} href={action.url}>
                    <Button 
                      variant={action.isPrimary ? "default" : "outline"} 
                      size="sm"
                      className="rounded-full text-[10px] font-bold h-9 px-4"
                      onClick={() => !notification.isRead && markAsReadMutation.mutate(notification.id)}
                    >
                      {action.label}
                    </Button>
                  </Link>
                ))}
                
                {!notification.actions && notification.deepLink && (
                  <Link href={notification.deepLink}>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      className="rounded-full text-[10px] font-bold h-9 px-4 bg-muted hover:bg-muted/80 text-foreground"
                      onClick={() => !notification.isRead && markAsReadMutation.mutate(notification.id)}
                    >
                      View Details
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Quick Actions (Mark Read / Archive) */}
            <div className="flex sm:flex-col gap-2 shrink-0 self-end sm:self-start mt-4 sm:mt-0">
              {!notification.isRead && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => markAsReadMutation.mutate(notification.id)}
                  title="Mark as read"
                  className="text-primary hover:bg-primary/5 rounded-full h-8 w-8"
                >
                  <CheckCheck className="h-4.5 w-4.5" />
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="icon" 
                title="Archive"
                className="text-muted-foreground hover:bg-destructive/5 hover:text-destructive rounded-full h-8 w-8"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="py-6 space-y-6 sm:px-4 lg:px-0">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <span className="text-primary font-bold text-[10px] uppercase tracking-wider block">Matrimonial Alerts</span>
          <h1 className="text-3xl font-heading font-black tracking-tight text-foreground">Notification Center</h1>
          <p className="text-xs text-muted-foreground">Manage your matrimonial matches, messages, and platform updates.</p>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={handleMarkAll} className="rounded-full text-xs font-bold px-4 border-border/60 hover:bg-[#FCF9F7] bg-white h-10">
            <CheckCheck className="h-4 w-4 mr-2" /> Mark all read
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="mb-6 bg-muted/40 w-full sm:w-auto overflow-x-auto flex justify-start rounded-full p-1 border border-border/10">
          <TabsTrigger value="all" className="rounded-full px-6 text-xs font-semibold py-2">All</TabsTrigger>
          <TabsTrigger value="unread" className="rounded-full px-6 text-xs font-semibold py-2">Unread</TabsTrigger>
          <TabsTrigger value="system" className="rounded-full px-6 text-xs font-semibold py-2">System</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all" className="mt-0 outline-none">
          {renderList('all')}
        </TabsContent>
        <TabsContent value="unread" className="mt-0 outline-none">
          {renderList('unread')}
        </TabsContent>
        <TabsContent value="system" className="mt-0 outline-none">
          {renderList('system')}
        </TabsContent>
      </Tabs>

    </div>
  );
}
