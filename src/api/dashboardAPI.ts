// src/api/dashboardAPI.ts - PRODUCTION READY API SERVICE

import api from './axios'; // Same axios instance as your other APIs

// ✅ Dashboard interfaces matching backend
export interface DashboardStats {
  activeSurveys: number;
  totalResponses: number;
  completionRate: number;
  activeUsers: number;
  responsesToday: number;
  responseGrowth: number;
  averageTime: number;
  topPerformingSurvey: string;
  isNewOrganization: boolean; // ✅ FIX: Add missing property
  organizationAge?: number; // ✅ FIX: Add optional property
}
export interface ResponseTrend {
  date: string;
  responses: number;
  completions: number;
  visitors: number;
  bounceRate: number;
}

export interface SurveyPerformance {
  id: string;
  title: string;
  responses: number;
  completionRate: number;
  status: string;
  createdAt: string;
  trend: 'up' | 'down' | 'stable';
  avgTime: number;
}

export interface QuickInsight {
  type: 'success' | 'warning' | 'info' | 'danger';
  title: string;
  description: string;
  action?: string;
  actionUrl?: string;
  priority: 'high' | 'medium' | 'low';
  category: 'performance' | 'engagement' | 'technical' | 'business';
}

export interface TeamActivity {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: string;
  target: string;
  targetId: string;
  timestamp: string;
  metadata?: any;
}

export interface RealTimeMetrics {
  activeRespondents: number;
  responsesInLast24h: number;
  averageSessionTime: number;
  topCountries: Array<{
    country: string;
    count: number;
    percentage: number;
  }>;
  deviceBreakdown: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  browserStats: Array<{
    browser: string;
    count: number;
    percentage: number;
  }>;
}

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv' | 'powerpoint';
  dateRange?: {
    start: string;
    end: string;
  };
  surveyIds?: string[];
  includeCharts?: boolean;
  template?: 'standard' | 'executive' | 'detailed';
  branding?: {
    logo?: string;
    company?: string;
    colors?: {
      primary: string;
      secondary: string;
    };
  };
}

// ✅ Production-Grade Dashboard API Service
class DashboardAPIService {
  
  // ===== CORE DASHBOARD ENDPOINTS =====

  /**
   * Get organization-level statistics
   */
  async getOrganizationStats(): Promise<{ message: string; data: DashboardStats }> {
    try {
      const response = await api.get<{ message: string; data: DashboardStats }>('/dashboard/organization-stats');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch organization statistics');
    }
  }

  /**
   * Get response trends over time
   */
  async getResponseTrends(days: number = 30): Promise<{ message: string; data: ResponseTrend[] }> {
    try {
      const response = await api.get<{ message: string; data: ResponseTrend[] }>(
        `/dashboard/response-trends?days=${days}`
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch response trends');
    }
  }

  /**
   * Get survey performance metrics
   */
  async getSurveyPerformance(): Promise<{ message: string; data: SurveyPerformance[] }> {
    try {
      const response = await api.get<{ message: string; data: SurveyPerformance[] }>('/dashboard/survey-performance');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch survey performance data');
    }
  }

  /**
   * Get AI-powered quick insights
   */
  async getQuickInsights(): Promise<{ message: string; data: QuickInsight[] }> {
    try {
      const response = await api.get<{ message: string; data: QuickInsight[] }>('/dashboard/quick-insights');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch quick insights');
    }
  }

  /**
   * Get team activity feed
   */
  async getTeamActivity(limit: number = 20): Promise<{ message: string; data: TeamActivity[] }> {
    try {
      const response = await api.get<{ message: string; data: TeamActivity[] }>(
        `/dashboard/team-activity?limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch team activity');
    }
  }

  /**
   * Get real-time metrics
   */
  async getRealTimeMetrics(): Promise<{ message: string; data: RealTimeMetrics }> {
    try {
      const response = await api.get<{ message: string; data: RealTimeMetrics }>('/dashboard/real-time-metrics');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch real-time metrics');
    }
  }

  // ===== SURVEY-SPECIFIC DASHBOARD ENDPOINTS =====

  /**
   * Get live survey stats
   */
  async getLiveSurveyStats(surveyId: string): Promise<{ 
    message: string; 
    data: { 
      responses: number; 
      activeUsers: number; 
      lastResponseAt: string | null;
    } 
  }> {
    try {
      const response = await api.get(`/dashboard/surveys/${surveyId}/live-stats`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch live survey statistics');
    }
  }

  /**
   * Get survey analytics data
   */
  async getSurveyAnalytics(surveyId: string): Promise<{ 
    message: string; 
    data: any 
  }> {
    try {
      const response = await api.get(`/dashboard/surveys/${surveyId}/analytics`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch survey analytics');
    }
  }

  /**
   * Get chart data for specific visualization
   */
  async getChartData(
    chartType: 'bar' | 'line' | 'pie' | 'gauge' | 'word-cloud' | 'matrix',
    surveyId?: string,
    questionId?: string
  ): Promise<{ message: string; data: any }> {
    try {
      const params = new URLSearchParams();
      if (surveyId) params.append('surveyId', surveyId);
      if (questionId) params.append('questionId', questionId);
      
      const response = await api.get(
        `/dashboard/charts/${chartType}?${params.toString()}`
      );
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, `Failed to fetch ${chartType} chart data`);
    }
  }

  // ===== EXPORT FEATURES =====

  /**
   * Export dashboard data in multiple formats
   */
  async exportDashboardData(options: ExportOptions): Promise<Blob> {
    try {
      const response = await api.post('/dashboard/export', options, {
        responseType: 'blob',
        headers: {
          'Accept': this.getContentType(options.format)
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, `Failed to export dashboard data as ${options.format}`);
    }
  }

  /**
   * Generate branded PDF report
   */
  async generatePDFReport(options: {
    surveyIds: string[];
    template: 'executive' | 'detailed' | 'summary';
    branding?: {
      logo?: string;
      company?: string;
      primaryColor?: string;
    };
    includeCharts?: boolean;
    dateRange?: {
      start: string;
      end: string;
    };
  }): Promise<Blob> {
    try {
      const response = await api.post('/dashboard/reports/pdf', options, {
        responseType: 'blob',
        headers: {
          'Accept': 'application/pdf'
        }
      });
      
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to generate PDF report');
    }
  }

  // ===== COLLABORATION FEATURES =====

  /**
   * Create shared dashboard
   */
  async createSharedDashboard(options: {
    name: string;
    surveyIds: string[];
    teamMembers: string[];
    permissions: 'view' | 'edit' | 'admin';
    expiresAt?: string;
  }): Promise<{ 
    message: string; 
    data: { 
      dashboardId: string; 
      shareUrl: string; 
    } 
  }> {
    try {
      const response = await api.post('/dashboard/shared', options);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to create shared dashboard');
    }
  }

  /**
   * Get dashboard comments and annotations
   */
  async getDashboardComments(dashboardId: string): Promise<{ 
    message: string; 
    data: Array<{
      id: string;
      userId: string;
      userName: string;
      comment: string;
      timestamp: string;
      chartId?: string;
      resolved: boolean;
    }> 
  }> {
    try {
      const response = await api.get(`/dashboard/${dashboardId}/comments`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch dashboard comments');
    }
  }

  // ===== CACHE MANAGEMENT =====

  /**
   * Clear dashboard cache
   */
  async clearCache(): Promise<{ message: string }> {
    try {
      const response = await api.delete('/dashboard/cache');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to clear dashboard cache');
    }
  }

  /**
   * Preload dashboard data for faster loading
   */
  async preloadDashboardData(): Promise<{ message: string }> {
    try {
      const response = await api.post('/dashboard/preload');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to preload dashboard data');
    }
  }

  // ===== REAL-TIME WEBSOCKET HELPERS =====

  /**
   * Initialize WebSocket connection for real-time updates
   */
  initializeRealTimeUpdates(organizationId: string, callback: (data: any) => void): WebSocket | null {
    try {
      const wsUrl = `${process.env.REACT_APP_WS_URL || 'ws://localhost:4000'}/dashboard-updates/${organizationId}`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('📊 Dashboard WebSocket connected');
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          callback(data);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };
      
      ws.onerror = (error) => {
        console.error('Dashboard WebSocket error:', error);
      };
      
      ws.onclose = () => {
        console.log('📊 Dashboard WebSocket disconnected');
      };
      
      return ws;
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      return null;
    }
  }

  // ===== UTILITY METHODS =====

  /**
   * Get content type for export format
   */
  private getContentType(format: string): string {
    const types = {
      'pdf': 'application/pdf',
      'excel': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'csv': 'text/csv',
      'powerpoint': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    };
    return types[format as keyof typeof types] || 'application/octet-stream';
  }

  /**
   * Enhanced error handling - same pattern as surveyAPI
   */
  private handleError(error: any, defaultMessage: string): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
      // Validation errors
      if (data.errors && Array.isArray(data.errors)) {
        return new Error(data.errors.join(', '));
      }
      
      // Single error message
      if (data.message) {
        return new Error(data.message);
      }
      
      // Prisma/Database errors
      if (data.error && typeof data.error === 'string') {
        return new Error(data.error);
      }
    }
    
    // HTTP status codes
    if (error.response?.status) {
      switch (error.response.status) {
        case 400:
          return new Error('Invalid dashboard request. Please check your parameters.');
        case 401:
          return new Error('You are not authorized to access dashboard data.');
        case 403:
          return new Error('Access denied. Insufficient permissions for dashboard.');
        case 404:
          return new Error('Dashboard data not found.');
        case 429:
          return new Error('Too many dashboard requests. Please try again later.');
        case 500:
          return new Error('Dashboard server error. Please try again later.');
        default:
          return new Error(defaultMessage);
      }
    }
    
    // Network errors
    if (error.code === 'NETWORK_ERROR') {
      return new Error('Network error. Please check your connection.');
    }
    
    // Timeout errors
    if (error.code === 'ECONNABORTED') {
      return new Error('Request timeout. Please try again.');
    }
    
    return new Error(defaultMessage);
  }

  // ===== ADVANCED ANALYTICS (SurveyJS PRO) =====

  /**
   * Get advanced analytics including cross-tabulation
   */
  async getAdvancedAnalytics(surveyId?: string): Promise<{ 
    message: string; 
    data: {
      crossTabData: {
        questions: string[];
        matrix: number[][];
        significance: number;
      };
      completionFunnel: Array<{
        step: string;
        started: number;
        completed: number;
        dropOffRate: number;
      }>;
      questionHeatMap: Array<{
        questionId: string;
        questionText: string;
        timeSpent: number;
        skipRate: number;
        errorRate: number;
      }>;
      sentimentAnalysis: {
        positive: number;
        neutral: number;
        negative: number;
        keywords: Array<{
          word: string;
          sentiment: 'positive' | 'negative' | 'neutral';
          frequency: number;
        }>;
      };
    }
  }> {
    try {
      const url = surveyId 
        ? `/dashboard/advanced-analytics?surveyId=${surveyId}`
        : '/dashboard/advanced-analytics';
      
      const response = await api.get(url);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch advanced analytics');
    }
  }

  // ===== NOTIFICATION HELPER =====

  /**
   * Show notification helper (for real-time updates)
   */
  showNotification(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): void {
    const colors = {
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
      info: '#3B82F6'
    };
    
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 12px 16px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 300px;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Slide in animation
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Slide out and remove
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 4000);
  }
}

export default new DashboardAPIService();
