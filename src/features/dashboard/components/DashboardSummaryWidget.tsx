'use client';

import React from 'react';
import { useDashboardSummary } from '@/features/matches-core/hooks/useMatchesQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Info, CheckCircle, Activity, Users, UserPlus, Heart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export function DashboardSummaryWidget() {
  const { data: summary, isLoading, isError } = useDashboardSummary();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-premium" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-32 w-full rounded-premium" />
          <Skeleton className="h-32 w-full rounded-premium" />
          <Skeleton className="h-32 w-full rounded-premium" />
          <Skeleton className="h-32 w-full rounded-premium" />
        </div>
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <Card className="border-destructive/50 bg-destructive/5">
        <CardContent className="p-6 text-center text-destructive">
          Failed to load dashboard summary. Please try again later.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alerts / Banners */}
      {summary.alerts.length > 0 && (
        <div className="space-y-3">
          {summary.alerts.map((alert) => (
            <div 
              key={alert.id}
              className={`p-4 rounded-premium border flex items-start gap-3 shadow-sm ${
                alert.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950 dark:border-amber-900 dark:text-amber-200' :
                alert.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-900 dark:text-emerald-200' :
                'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-200'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {alert.type === 'warning' && <AlertTriangle className="h-5 w-5" />}
                {alert.type === 'success' && <CheckCircle className="h-5 w-5" />}
                {alert.type === 'info' && <Info className="h-5 w-5" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{alert.message}</p>
              </div>
              {alert.actionLink && (
                <Link href={alert.actionLink} className="shrink-0 text-sm font-semibold underline hover:no-underline">
                  Action Required
                </Link>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile Health</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{summary.profileHealthScore}%</div>
            <p className="text-xs text-muted-foreground">Complete your profile to boost</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Visitors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{summary.recentVisitorsCount}</div>
            <p className="text-xs text-muted-foreground">+2 since yesterday</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-heading">{summary.pendingRequestsCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting your response</p>
          </CardContent>
        </Card>

        <Link href="/matches">
          <Card className="bg-primary text-primary-foreground hover:opacity-90 transition-opacity cursor-pointer h-full border-transparent">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today&apos;s Matches</CardTitle>
              <Heart className="h-4 w-4 opacity-80" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-heading">{summary.todaysMatchesCount}</div>
              <p className="text-xs opacity-80 mt-1">Tap to view your daily curated list</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
