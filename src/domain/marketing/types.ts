export interface CampaignDTO {
  id: string;
  name: string;
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH';
  targetAudience: string;
  scheduledAt: string;
  sentCount: number;
  openRate: number;
  status: 'SCHEDULED' | 'SENDING' | 'COMPLETED' | 'CANCELLED';
}
