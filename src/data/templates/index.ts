// src/data/templates/index.ts - UPDATED WITH NEW TEMPLATES
import { customerSatisfactionTemplate } from './customer-satisfaction';
import { employeeFeedbackTemplate } from './employee-feedback';
import { basicCustomerFeedbackTemplate } from './basic-customer-feedback';
import { productReviewTemplate } from './product-review';
import { eventFeedbackTemplate } from './event-feedback';

export interface SurveyTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  estimatedTime: string;
  questions: number;
  features: string[];
  schema: any;
  isPremium?: boolean;
  rating?: number;
  usageCount?: number;
}

// ✅ EXPANDED TEMPLATE COLLECTION - NO FILE UPLOADS
export const freeTemplates: SurveyTemplate[] = [
  {
    ...basicCustomerFeedbackTemplate,
    isPremium: false,
    rating: 4.9,
    usageCount: 15200
  },
  {
    ...productReviewTemplate,
    isPremium: false,
    rating: 4.8,
    usageCount: 11800
  },
  {
    ...eventFeedbackTemplate,
    isPremium: false,
    rating: 4.7,
    usageCount: 8600
  },
  {
    ...customerSatisfactionTemplate,
    isPremium: true,
    rating: 4.8,
    usageCount: 12500
  },
  {
    ...employeeFeedbackTemplate,
    isPremium: true,
    rating: 4.9,
    usageCount: 8900
  }
];

// ✅ UPDATED TEMPLATE CATEGORIES
export const templateCategories = [
  {
    id: 'all',
    name: 'All Templates',
    icon: '📋',
    count: freeTemplates.length,
    description: 'Browse all available templates'
  },
  {
    id: 'business',
    name: 'Business',
    icon: '🏢',
    count: freeTemplates.filter(t => t.category === 'business').length,
    description: 'Customer feedback, reviews, business insights'
  },
  {
    id: 'employee',
    name: 'Employee',
    icon: '👥',
    count: freeTemplates.filter(t => t.category === 'employee').length,
    description: 'Engagement, satisfaction, performance reviews'
  },
  {
    id: 'events',
    name: 'Events',
    icon: '🎉',
    count: freeTemplates.filter(t => t.category === 'events').length,
    description: 'Event feedback, conference reviews, workshops'
  }
];

// ✅ HELPER FUNCTIONS REMAIN SAME
export const getTemplatesByCategory = (category: string): SurveyTemplate[] => {
  if (category === 'all') {
    return freeTemplates;
  }
  return freeTemplates.filter(template => template.category === category);
};

export const getTemplateById = (id: string): SurveyTemplate | undefined => {
  return freeTemplates.find(template => template.id === id);
};
