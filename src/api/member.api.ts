import { MemberDTO, MemberFilterDTO } from '@/domain/member/types';

export const memberApi = {
  async fetchMembers(filter: MemberFilterDTO): Promise<{ data: MemberDTO[]; total: number }> {
    // API endpoint placeholder ready for REST endpoint connection: GET /api/v1/admin/members
    return {
      data: [
        { id: '#1001', name: 'Zaid Rahman', gender: 'Male', age: 28, location: 'Mumbai, India', tier: 'GOLD', verificationLevel: 'Level 3 Govt ID', status: 'ACTIVE', createdAt: '2026-08-01' },
        { id: '#1002', name: 'Fatima Al-Hassan', gender: 'Female', age: 25, location: 'Hyderabad, India', tier: 'PLATINUM', verificationLevel: 'Level 3 Govt ID', status: 'ACTIVE', createdAt: '2026-08-02' },
        { id: '#1003', name: 'Tariq Mahmood', gender: 'Male', age: 31, location: 'Bangalore, India', tier: 'FREE', verificationLevel: 'Level 2 Selfie', status: 'PENDING_APPROVAL', createdAt: '2026-08-03' },
        { id: '#1004', name: 'Aisha Siddiqui', gender: 'Female', age: 24, location: 'Delhi, India', tier: 'GOLD', verificationLevel: 'Level 1 Contact', status: 'ACTIVE', createdAt: '2026-08-04' },
      ],
      total: 48290,
    };
  },

  async updateMemberStatus(id: string, status: string): Promise<{ success: boolean }> {
    // API endpoint placeholder: PATCH /api/v1/admin/members/:id/status
    return { success: true };
  }
};
