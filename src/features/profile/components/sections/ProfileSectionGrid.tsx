'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit2 } from 'lucide-react';

interface InfoItemProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}

export const InfoItem = ({ label, value, icon }: InfoItemProps) => (
  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FCF9F7]/60 dark:bg-muted/30 border border-border/30">
    {icon && (
      <div className="h-9 w-9 rounded-xl bg-white dark:bg-card border border-border/30 flex items-center justify-center text-primary shrink-0 shadow-xs">
        {icon}
      </div>
    )}
    <div className="flex flex-col min-w-0">
      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">{label}</span>
      <span className="text-xs font-bold text-foreground truncate mt-0.5">
        {value || <span className="text-muted-foreground italic font-normal">Not provided</span>}
      </span>
    </div>
  </div>
);

interface ProfileSectionProps {
  title: string;
  icon?: React.ReactNode;
  onEdit?: () => void;
  children: React.ReactNode;
  isEditable?: boolean;
  className?: string;
  headerAccent?: boolean;
}

export function ProfileSection({ title, icon, onEdit, children, isEditable = true, className, headerAccent }: ProfileSectionProps) {
  return (
    <Card className={`border-border/40 shadow-xs hover:shadow-md transition-shadow overflow-hidden rounded-[28px] group ${className || ''}`}>
      <CardHeader className={`py-4 px-6 flex flex-row items-center justify-between space-y-0 border-b border-border/20 ${headerAccent ? 'bg-[#FCF9F7] dark:bg-primary/5' : 'bg-muted/10'}`}>
        <CardTitle className="text-base font-heading font-black text-foreground flex items-center gap-2">
          {icon && <span className="text-primary">{icon}</span>}
          {title}
        </CardTitle>
        {isEditable && onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit} className="h-8 px-2.5 text-xs font-bold text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-full transition-all">
            <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-5">
        {children}
      </CardContent>
    </Card>
  );
}
