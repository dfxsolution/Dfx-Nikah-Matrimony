export interface MatchPairDTO {
  id: string;
  maleUserId: string;
  maleUserName: string;
  femaleUserId: string;
  femaleUserName: string;
  compatibilityScore: number;
  status: 'SUGGESTED' | 'INTEREST_EXPRESSED' | 'MUTUAL_MATCH' | 'REJECTED';
  matchedAt: string;
}
