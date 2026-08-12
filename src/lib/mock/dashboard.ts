export interface MockDashboardStats {
  profileViews: number;
  newMatches: number;
  interestsReceived: number;
  profileCompletion: number;
  recentVisitors: Array<{
    id: string;
    name: string;
    avatar: string;
    time: string;
  }>;
}

export const mockDashboardStats: MockDashboardStats = {
  profileViews: 124,
  newMatches: 3,
  interestsReceived: 7,
  profileCompletion: 95,
  recentVisitors: [
    {
      id: "v_1",
      name: "Tariq H.",
      avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=150&auto=format&fit=crop",
      time: "2h ago",
    },
    {
      id: "v_2",
      name: "Omar T.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      time: "5h ago",
    },
    {
      id: "v_3",
      name: "Yusuf A.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      time: "1d ago",
    }
  ]
};
