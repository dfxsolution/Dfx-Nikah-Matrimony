import { TransactionDTO } from '@/domain/payment/types';

export const paymentApi = {
  async fetchTransactions(): Promise<TransactionDTO[]> {
    // API endpoint placeholder: GET /api/v1/admin/payments/transactions
    return [
      { id: 'tx-901', userId: 'usr-101', userName: 'Zaid Rahman', amount: 2499, currency: 'INR', gateway: 'RAZORPAY', gatewayTransactionId: 'pay_N8912z', status: 'SUCCESS', timestamp: '2026-08-08 14:20', description: 'Gold Subscription Plan' },
    ];
  }
};
