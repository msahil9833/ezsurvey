import api from './axios';

export interface SubscriptionPlan {
  id: string;
  name: string;
  displayName: string;
  description: string;
  price: number;
  billingCycle: string;
  features: string[];
  limits: {
    surveys: number;
    responses: number;
    users: number;
    storage?: number;
    apiCalls?: number;
  };
  isPopular: boolean;
  planLevel: number;
  ctaText: string;
  marketingCopy?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

class SubscriptionService {
  /**
   * Get all active subscription plans
   */
  async getPlans(): Promise<SubscriptionPlan[]> {
    try {
      console.log('🔄 Fetching subscription plans from API...');
      
      const response = await api.get<ApiResponse<SubscriptionPlan[]>>('/subscriptions/plans');
      
      console.log('✅ Subscription plans fetched:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Failed to fetch subscription plans:', error);
      throw new Error('Failed to load subscription plans. Please try again.');
    }
  }

  /**
   * Get plans filtered by billing cycle
   */
  async getPlansByCycle(cycle: 'monthly' | 'annual'): Promise<SubscriptionPlan[]> {
    try {
      console.log('🔄 Fetching plans for cycle:', cycle);
      
      const response = await api.get<ApiResponse<SubscriptionPlan[]>>(`/subscriptions/plans/cycle/${cycle}`);
      
      console.log('✅ Plans fetched for cycle:', cycle);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Failed to fetch plans by cycle:', error);
      throw new Error(`Failed to load ${cycle} plans. Please try again.`);
    }
  }
}

export default new SubscriptionService();
