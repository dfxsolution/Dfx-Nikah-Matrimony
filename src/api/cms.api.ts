import { FAQItemDTO, CMSArticleDTO } from '@/domain/cms/types';

export const cmsApi = {
  async fetchFAQs(): Promise<FAQItemDTO[]> {
    // API endpoint placeholder: GET /api/v1/cms/faqs
    return [
      { id: 'faq-1', question: 'How is privacy protected on DFX Nikah?', answer: 'Photos are blurred by default.', category: 'Privacy', order: 1, status: 'PUBLISHED' },
      { id: 'faq-2', question: 'What is the role of Wali in Islamic Matrimony?', answer: 'Wali details are recorded during registration.', category: 'Guidance', order: 2, status: 'PUBLISHED' },
    ];
  },

  async publishCMSItem(id: string, type: 'FAQ' | 'ARTICLE'): Promise<{ success: boolean }> {
    // API endpoint placeholder: POST /api/v1/admin/cms/:type/:id/publish
    return { success: true };
  }
};
