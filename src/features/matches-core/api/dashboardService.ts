import { DashboardSummary } from '../types';

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          profileHealthScore: 85,
          recentVisitorsCount: 12,
          pendingRequestsCount: 3,
          todaysMatchesCount: 24,
          hasPremium: false,
          alerts: [
            {
              id: 'verify-id',
              type: 'warning',
              message: 'Verify your ID to get the Trusted Badge and 2x more matches.',
              actionLink: '/onboarding?step=identity_verification'
            },
            {
              id: 'new-match',
              type: 'success',
              message: 'You have a new mutual match with Sarah!',
              actionLink: '/matches?filter=mutual'
            }
          ]
        });
      }, 600);
    });
  }
};
