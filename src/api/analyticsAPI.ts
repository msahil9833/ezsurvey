// src/api/analyticsAPI.ts - PURE BACKEND INTEGRATION (NO FALLBACKS)
import api from './axios';

// ✅ Analytics interfaces (keep same)
export interface GlobalStats {
  totalSurveys: number;
  totalResponses: number;
  averageCompletionRate: number;
  activeUsers: number;
  responsesThisMonth: number;
  surveyGrowth: number;
  responseGrowth: number;
  userGrowth: number;
}

export interface MonthlyTrend {
  month: string;
  surveys: number;
  responses: number;
  users: number;
  completionRate: number;
}

export interface SurveyTypeData {
  name: string;
  value: number;
  color: string;
  count: number;
}

export interface DeviceAnalytics {
  device: string;
  responses: number;
  percentage: number;
}

export interface TopSurvey {
  id: string;
  title: string;
  responses: number;
  completionRate: number;
  createdAt: string;
  status: string;
}

export interface QuickInsight {
  type: 'success' | 'warning' | 'info' | 'danger';
  title: string;
  description: string;
  metric?: string | number;
  category: 'performance' | 'engagement' | 'growth' | 'quality';
}

class AnalyticsAPIService {
  
  /**
   * Global Statistics - PURE BACKEND CALL
   */
  async getGlobalStats(): Promise<{ message: string; data: GlobalStats }> {
    console.log('🔄 Calling REAL backend: /api/analytics/global-stats');
    
    const response = await api.get<{ message: string; data: GlobalStats }>('/analytics/global-stats');
    
    console.log('✅ Backend response - Global Stats:', response.data);
    return response.data;
  }

  /**
   * Monthly Trends - PURE BACKEND CALL
   */
  async getMonthlyTrends(months: number = 6): Promise<{ message: string; data: MonthlyTrend[] }> {
    console.log(`🔄 Calling REAL backend: /api/analytics/monthly-trends?months=${months}`);
    
    const response = await api.get<{ message: string; data: MonthlyTrend[] }>(`/analytics/monthly-trends?months=${months}`);
    
    console.log('✅ Backend response - Monthly Trends:', response.data);
    return response.data;
  }

  /**
   * Survey Types Distribution - PURE BACKEND CALL
   */
  async getSurveyTypes(): Promise<{ message: string; data: SurveyTypeData[] }> {
    console.log('🔄 Calling REAL backend: /api/analytics/survey-types');
    
    const response = await api.get<{ message: string; data: SurveyTypeData[] }>('/analytics/survey-types');
    
    console.log('✅ Backend response - Survey Types:', response.data);
    return response.data;
  }

  /**
   * Device Analytics - PURE BACKEND CALL
   */
  async getDeviceAnalytics(): Promise<{ message: string; data: DeviceAnalytics[] }> {
    console.log('🔄 Calling REAL backend: /api/analytics/device-breakdown');
    
    const response = await api.get<{ message: string; data: DeviceAnalytics[] }>('/analytics/device-breakdown');
    
    console.log('✅ Backend response - Device Analytics:', response.data);
    return response.data;
  }

  /**
   * Top Performing Surveys - PURE BACKEND CALL
   */
  async getTopSurveys(limit: number = 5): Promise<{ message: string; data: TopSurvey[] }> {
    console.log(`🔄 Calling REAL backend: /api/analytics/top-surveys?limit=${limit}`);
    
    const response = await api.get<{ message: string; data: TopSurvey[] }>(`/analytics/top-surveys?limit=${limit}`);
    
    console.log('✅ Backend response - Top Surveys:', response.data);
    return response.data;
  }

  /**
   * Quick Insights - PURE BACKEND CALL
   */
  async getQuickInsights(): Promise<{ message: string; data: QuickInsight[] }> {
    console.log('🔄 Calling REAL backend: /api/analytics/quick-insights');
    
    const response = await api.get<{ message: string; data: QuickInsight[] }>('/analytics/quick-insights');
    
    console.log('✅ Backend response - Quick Insights:', response.data);
    return response.data;
  }

  /**
   * Response Trends - PURE BACKEND CALL
   */
  async getResponseTrends(days: number = 30): Promise<{ message: string; data: any[] }> {
    console.log(`🔄 Calling REAL backend: /api/analytics/response-trends?days=${days}`);
    
    const response = await api.get<{ message: string; data: any[] }>(`/analytics/response-trends?days=${days}`);
    
    console.log('✅ Backend response - Response Trends:', response.data);
    return response.data;
  }
}

export default new AnalyticsAPIService();
