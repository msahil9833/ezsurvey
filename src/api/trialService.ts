// src/api/trialService.ts - Trial System API Service
import api from './axios';

// 🔥 TRIAL REQUEST INTERFACES
export interface TrialStatusRequest {
  // No body needed - organization comes from auth token
}

export interface ActivateTrialRequest {
  // No body needed - organization comes from auth token
}

export interface ConvertTrialRequest {
  planId: string;
  paymentMethodId?: string;
  promoCode?: string;
}

export interface ExtendTrialRequest {
  additionalDays: number;
  reason?: string;
}

// 🔥 TRIAL RESPONSE INTERFACES
export interface TrialStatusResponse {
  message: string;
  data: {
    isActive: boolean;
    daysRemaining: number;
    endDate: string;
    hasExpired: boolean;
    warningLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
    progressPercentage: number;
    startDate: string;
  };
}

export interface TrialActivationResponse {
  message: string;
  data: {
    success: boolean;
    organizationId: string;
    trialEndDate: string;
    trialDays: number;
    message: string;
  };
}

export interface TrialConversionResponse {
  message: string;
  data: {
    success: boolean;
    organizationId: string;
    planId: string;
    conversionDate: string;
    subscriptionId: string;
    message: string;
  };
}

export interface TrialAnalyticsResponse {
  message: string;
  data: {
    trialProgress: {
      totalDays: number;
      daysUsed: number;
      daysRemaining: number;
      progressPercentage: number;
    };
    currentUsage: {
      surveys: number;
      responses: number;
      users: number;
      storage: number;
    };
    usageTracking: Array<{
      metricType: string;
      currentCount: number;
      planLimit: number;
      usagePercentage: number;
    }>;
    availableFeatures: Array<{
      featureName: string;
      isEnabled: boolean;
      planRequired: string;
    }>;
  };
}

export interface UsageLimitsResponse {
  message: string;
  data: {
    limits: {
      surveys: { current: number; limit: number; percentage: number };
      responses: { current: number; limit: number; percentage: number };
      users: { current: number; limit: number; percentage: number };
      storage: { current: number; limit: number; percentage: number };
    };
    warnings: Array<{
      metricType: string;
      threshold: number;
      message: string;
    }>;
  };
}

class TrialService {
  /**
   * Get current trial status for organization
   */
  async getTrialStatus(): Promise<TrialStatusResponse> {
    try {
      const response = await api.get<TrialStatusResponse>('/trial/status');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Activate 14-day trial for organization
   */
  async activateTrial(): Promise<TrialActivationResponse> {
    try {
      const response = await api.post<TrialActivationResponse>('/trial/activate');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Convert trial to paid subscription
   */
  async convertTrialToPaid(conversionData: ConvertTrialRequest): Promise<TrialConversionResponse> {
    try {
      const response = await api.post<TrialConversionResponse>('/trial/convert', conversionData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Get trial analytics and usage data
   */
  async getTrialAnalytics(): Promise<TrialAnalyticsResponse> {
    try {
      const response = await api.get<TrialAnalyticsResponse>('/trial/analytics');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current usage limits and warnings
   */
  async getUsageLimits(): Promise<UsageLimitsResponse> {
    try {
      const response = await api.get<UsageLimitsResponse>('/trial/usage-limits');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Extend trial period (Admin feature)
   */
  async extendTrial(extensionData: ExtendTrialRequest): Promise<TrialActivationResponse> {
    try {
      const response = await api.post<TrialActivationResponse>('/trial/extend', extensionData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Check if feature is available for current plan
   */
  async checkFeatureAccess(featureName: string): Promise<{ available: boolean; upgradeRequired: boolean }> {
    try {
      const response = await api.get(`/trial/feature-check/${featureName}`);
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Track feature usage (for analytics)
   */
  async trackFeatureUsage(featureName: string, metadata?: any): Promise<void> {
    try {
      await api.post('/trial/track-usage', { featureName, metadata });
    } catch (error: any) {
      // Don't throw errors for tracking - it's non-critical
      console.warn('Feature usage tracking failed:', error);
    }
  }

  /**
   * Get trial warnings and alerts
   */
  async getTrialWarnings(): Promise<{ warnings: Array<any>; alerts: Array<any> }> {
    try {
      const response = await api.get('/trial/warnings');
      return response.data.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // Enhanced error handling method (same pattern as authService)
  private handleError(error: any): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
      // Handle trial-specific error codes
      if (data.errorCode) {
        switch (data.errorCode) {
          case 'TRIAL_EXPIRED':
            return new Error('Your trial has expired. Please upgrade to continue.');
          case 'TRIAL_ALREADY_ACTIVE':
            return new Error('Trial is already active for this organization.');
          case 'FEATURE_NOT_AVAILABLE':
            return new Error(`This feature is not available in your current plan. ${data.upgradeRequired ? 'Upgrade required.' : ''}`);
          case 'USAGE_LIMIT_REACHED':
            return new Error(`You have reached your ${data.metricType} limit. Upgrade to continue.`);
          case 'INVALID_PLAN':
            return new Error('Selected plan is not valid or available.');
          case 'PAYMENT_REQUIRED':
            return new Error('Payment information is required for this operation.');
          default:
            return new Error(data.message || 'Trial operation failed.');
        }
      }
      
      if (data.errors && Array.isArray(data.errors)) {
        return new Error(data.errors.join(', '));
      }
      
      if (data.message) {
        return new Error(data.message);
      }
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return new Error('Network error. Please check your connection.');
    }
    
    if (error.code === 'ECONNABORTED') {
      return new Error('Request timeout. Please try again.');
    }
    
    return new Error('Something went wrong. Please try again.');
  }
}

export default new TrialService();
