export type MemberGender = 'Male' | 'Female';
export type MemberStatus = 'ACTIVE' | 'PENDING_APPROVAL' | 'BLOCKED' | 'REPORTED' | 'DELETED' | 'ARCHIVED';
export type MemberTier = 'FREE' | 'GOLD' | 'PLATINUM';

export interface MemberDTO {
  id: string;
  name: string;
  gender: MemberGender;
  age: number;
  location: string;
  tier: MemberTier;
  verificationLevel: string;
  status: MemberStatus;
  createdAt: string;
  email?: string;
  phone?: string;
  occupation?: string;
  education?: string;
  isVerified?: boolean;
  bio?: string;
  photoUrl?: string;
}

export interface MemberFilterDTO {
  gender?: MemberGender;
  status?: MemberStatus;
  tier?: MemberTier;
  searchQuery?: string;
  page: number;
  pageSize: number;
}
