'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, Eye, MessageCircle, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Mock Data
const ACTIVITIES = [
  {
    id: '1',
    type: 'like',
    user: { name: 'Aisha', image: 'https://i.pravatar.cc/150?img=1', id: 'u1' },
    time: '2 hours ago',
    message: 'liked your profile',
  },
  {
    id: '2',
    type: 'view',
    user: { name: 'Fatima', image: 'https://i.pravatar.cc/150?img=5', id: 'u2' },
    time: '4 hours ago',
    message: 'viewed your profile',
  },
  {
    id: '3',
    type: 'message',
    user: { name: 'Zainab', image: 'https://i.pravatar.cc/150?img=9', id: 'u3' },
    time: 'Yesterday',
    message: 'sent you a message',
  },
  {
    id: '4',
    type: 'shortlist',
    user: { name: 'Maryam', image: 'https://i.pravatar.cc/150?img=12', id: 'u4' },
    time: '2 days ago',
    message: 'shortlisted your profile',
  }
];

export function RecentActivityWidget() {
  return (
    <Card className="shadow-sm border-border h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border/50">
        <CardTitle className="text-lg font-heading">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <div className="divide-y divide-border/50">
          {ACTIVITIES.map((activity) => (
            <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors cursor-pointer group">
              <div className="relative">
                <Avatar className="h-10 w-10 border border-border">
                  <AvatarImage src={activity.user.image} alt={activity.user.name} />
                  <AvatarFallback>{activity.user.name[0]}</AvatarFallback>
                </Avatar>
                <div className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full flex items-center justify-center text-white border-2 border-background
                  ${activity.type === 'like' ? 'bg-rose-500' : 
                    activity.type === 'view' ? 'bg-blue-500' : 
                    activity.type === 'message' ? 'bg-primary' : 'bg-amber-500'}`}
                >
                  {activity.type === 'like' && <Heart className="h-2.5 w-2.5" />}
                  {activity.type === 'view' && <Eye className="h-2.5 w-2.5" />}
                  {activity.type === 'message' && <MessageCircle className="h-2.5 w-2.5" />}
                  {activity.type === 'shortlist' && <Star className="h-2.5 w-2.5" />}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{activity.user.name}</span> {activity.message}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <div className="p-4 border-t border-border/50">
        <Button variant="ghost" className="w-full text-muted-foreground hover:text-primary">
          View All Activity
        </Button>
      </div>
    </Card>
  );
}
