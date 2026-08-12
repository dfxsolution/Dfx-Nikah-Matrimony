'use client';

import React, { useRef, useEffect } from 'react';
import { Bell, Check, Heart, ShieldCheck, Sparkles, MessageCircle } from 'lucide-react';
import { useNotifications, useMarkNotificationRead } from '../../hooks/useNotificationQueries';
import { useNotificationStore } from '../../store/useNotificationStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { AppNotification } from '../../types';

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const unreadCount = useNotificationStore(state => state.unreadCount);
  const notifications = useNotificationStore(state => state.notifications);
  
  const { isLoading } = useNotifications();
  const markAsReadMutation = useMarkNotificationRead();
  const markAllAsRead = useNotificationStore(state => state.markAllAsRead);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (id: string) => {
    markAsReadMutation.mutate(id);
    setIsOpen(false);
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'INTEREST_RECEIVED': 
        return <Heart className="h-3 w-3 text-rose-500 fill-current" />;
      case 'INTEREST_ACCEPTED': 
        return <Check className="h-3 w-3 text-emerald-500 stroke-[3px]" />;
      case 'SYSTEM_ANNOUNCEMENT': 
        return <Sparkles className="h-3 w-3 text-amber-500 fill-current" />;
      case 'MESSAGE_RECEIVED': 
        return <MessageCircle className="h-3 w-3 text-blue-500 fill-current" />;
      case 'VERIFICATION_APPROVED': 
        return <ShieldCheck className="h-3 w-3 text-emerald-500" />;
      default: 
        return <Bell className="h-3 w-3 text-primary" />;
    }
  };

  // Group notifications by date
  const getGroupedNotifications = () => {
    const today: AppNotification[] = [];
    const yesterday: AppNotification[] = [];
    const earlier: AppNotification[] = [];

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 86400000;

    notifications.forEach(n => {
      const time = new Date(n.timestamp).getTime();
      if (time >= startOfToday) {
        today.push(n);
      } else if (time >= startOfYesterday) {
        yesterday.push(n);
      } else {
        earlier.push(n);
      }
    });

    return { today, yesterday, earlier };
  };

  const { today, yesterday, earlier } = getGroupedNotifications();

  return (
    <div className="relative" ref={dropdownRef}>
      <Button 
        variant="ghost" 
        size="icon" 
        className="relative hover:bg-muted/50 rounded-full h-10 w-10 active:scale-95 transition-transform"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle notifications menu"
        aria-expanded={isOpen}
      >
        <Bell className="h-[21px] w-[21px] text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 h-4 w-4 rounded-full bg-primary text-[10px] font-bold flex items-center justify-center text-white border-2 border-background shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white border border-border/40 rounded-[28px] shadow-lg z-50 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header */}
          <div className="px-6 py-4 border-b border-border/30 flex items-center justify-between">
            <h3 className="font-heading font-extrabold text-sm text-foreground">Notifications</h3>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-xs font-semibold text-primary hover:bg-primary/5 rounded-full px-3"
                onClick={() => markAllAsRead()}
              >
                Mark all read
              </Button>
            )}
          </div>
          
          {/* Scrollable list */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-border/20">
            {isLoading ? (
              <div className="p-10 text-center text-muted-foreground text-xs font-medium">Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground space-y-3">
                <Bell className="h-8 w-8 mx-auto text-muted-foreground/30" />
                <p className="text-xs font-medium">No notifications yet.</p>
              </div>
            ) : (
              <div className="space-y-4 py-3">
                {/* Today Section */}
                {today.length > 0 && (
                  <div className="space-y-2">
                    <span className="px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Today</span>
                    {today.map(notification => (
                      <NotificationItem key={notification.id} notification={notification} getIcon={getIcon} onClick={handleNotificationClick} />
                    ))}
                  </div>
                )}

                {/* Yesterday Section */}
                {yesterday.length > 0 && (
                  <div className="space-y-2">
                    <span className="px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Yesterday</span>
                    {yesterday.map(notification => (
                      <NotificationItem key={notification.id} notification={notification} getIcon={getIcon} onClick={handleNotificationClick} />
                    ))}
                  </div>
                )}

                {/* Earlier Section */}
                {earlier.length > 0 && (
                  <div className="space-y-2">
                    <span className="px-6 text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">Earlier</span>
                    {earlier.map(notification => (
                      <NotificationItem key={notification.id} notification={notification} getIcon={getIcon} onClick={handleNotificationClick} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="p-3 border-t border-border/30 bg-muted/10">
            <Link href="/notifications" onClick={() => setIsOpen(false)}>
              <Button variant="ghost" className="w-full text-xs font-semibold text-primary hover:bg-primary/5 rounded-full py-4 h-auto">
                View all notifications
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationItem({ 
  notification, 
  getIcon, 
  onClick 
}: { 
  notification: AppNotification; 
  getIcon: (type: string) => React.ReactNode; 
  onClick: (id: string) => void;
}) {
  return (
    <Link 
      href={notification.deepLink || '#'}
      onClick={() => onClick(notification.id)}
      className={`px-6 py-3 flex gap-3.5 hover:bg-[#FCF9F7]/50 transition-colors relative ${!notification.isRead ? 'bg-primary/[0.03]' : ''}`}
    >
      <div className="shrink-0 relative mt-0.5">
        {notification.actor?.avatar ? (
          <Avatar className="h-10 w-10 border border-border/40">
            <AvatarImage src={notification.actor.avatar} alt={notification.actor.name} className="object-cover" />
            <AvatarFallback>{notification.actor.name[0]}</AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-10 w-10 rounded-full bg-[#FCF9F7] flex items-center justify-center border border-border/30">
            {getIcon(notification.type)}
          </div>
        )}
        
        {notification.actor && (
          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white flex items-center justify-center border border-border/20 shadow-xs">
             {getIcon(notification.type)}
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0 space-y-0.5">
        <h4 className="text-xs font-bold text-foreground leading-tight">{notification.title}</h4>
        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{notification.description}</p>
        <span className="text-[10px] text-muted-foreground/60 block pt-0.5">
          {new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      
      {!notification.isRead && (
        <span className="h-2 w-2 rounded-full bg-primary shrink-0 self-center" />
      )}
    </Link>
  );
}
