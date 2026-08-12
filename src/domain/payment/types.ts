export interface TransactionDTO {
  id: string;
  userId?: string;
  userName?: string;
  memberId?: string;
  memberName?: string;
  planName?: string;
  amount: number;
  currency: string;
  gateway: 'RAZORPAY' | 'STRIPE';
  gatewayTransactionId?: string;
  status: 'SUCCESS' | 'FAILED' | 'REFUNDED';
  timestamp?: string;
  createdAt?: string;
  description?: string;
  [key: string]: unknown;
}
