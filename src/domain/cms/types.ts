export type CMSStatus = 'DRAFT' | 'PREVIEW' | 'PUBLISHED' | 'ARCHIVED';

export interface CMSArticleDTO {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  author: string;
  status: CMSStatus;
  publishedAt?: string;
  updatedAt: string;
}

export interface FAQItemDTO {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  status: CMSStatus;
}
