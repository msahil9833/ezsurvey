// File: src/services/superAdminAPI.ts - REAL API INTEGRATION
// import { apiService } from './api.service';
import api from './axios';

// ✅ Super Admin Interfaces
export interface SuperAdminDashboardStats {
  totalOrgs: number;
  activeOrgs: number;
  totalUsers: number;
  totalSurveys: number;
  totalResponses: number;
}

export interface GrowthData {
  orgs: number;
  users: number;
  surveys: number;
  responses: number;
}

export interface GrowthDataPoint {
  name: string;
  orgs: number;
  surveys: number;
  responses: number;
  month_date?: Date;
}

export interface ActivityItem {
  id: string;
  action: string;
  entity: string;
  time: string;
}

export interface OrganizationData {
  id: string;
  name: string;
  description: string;
  website?: string;                           // ✅ ADD
  plan: 'free' | 'pro' | 'enterprise';      // ✅ RENAME from subscriptionPlan
  status: 'active' | 'pending' | 'suspended' | 'inactive';
  usersCount: number;
  surveysCount: number;
  responsesCount: number;
  monthlyResponseLimit?: number;              // ✅ ADD
  createdAt: string;
  lastActivity?: string;                      // ✅ ADD
  billingEmail?: string;                      // ✅ ADD
  industry?: string;                          // ✅ ADD
  size?: string;                              // ✅ ADD
}

export interface SuperAdminDashboardResponse {
  stats: SuperAdminDashboardStats;
  growth: GrowthData;
}

export interface OrganizationsResponse {
  organizations: OrganizationData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}


export interface OrganizationsSummary {
  totalOrganizations: number;
  activeOrganizations: number;
  pendingOrganizations: number;
  suspendedOrganizations: number;
  totalUsers: number;
  totalSurveys: number;
  totalResponses: number;
  planDistribution: {
    free: number;
    pro: number;
    enterprise: number;
  };
}

class SuperAdminAPIService {
  
  /**
   * ✅ Dashboard Stats - Real API Call
   */
    async getDashboardStats(): Promise<SuperAdminDashboardResponse> {
    try {
      console.log('🚀 Calling Dashboard Stats API...');
      const response = await api.get('/super-admin/dashboard-stats');
      console.log('✅ Dashboard Stats Response:', response);
      console.log('✅ Dashboard Stats Data:', response.data);
      
      // ✅ VALIDATE RESPONSE STRUCTURE
      if (!response.data || !response.data.data) {
        console.error('❌ Invalid response structure:', response.data);
        throw new Error('Invalid API response structure');
      }
      
      return response.data.data; // ✅ NOTICE: .data.data (nested)
    } catch (error: any) {
      console.error('❌ Dashboard Stats API Error:', error);
      console.error('❌ Error Response:', error.response?.data);
      console.error('❌ Error Status:', error.response?.status);
      throw new Error('Failed to load dashboard statistics');
    }
  }

  async getGrowthAnalytics(): Promise<{ growthData: GrowthDataPoint[] }> {
    try {
      console.log('🚀 Calling Growth Analytics API...');
      const response = await api.get('/super-admin/growth-analytics');
      console.log('✅ Growth Analytics Response:', response);
      console.log('✅ Growth Analytics Data:', response.data);
      
      if (!response.data || !response.data.data) {
        console.error('❌ Invalid growth response structure:', response.data);
        throw new Error('Invalid growth API response structure');
      }
      
      return response.data.data; // ✅ NOTICE: .data.data (nested)
    } catch (error: any) {
      console.error('❌ Growth Analytics API Error:', error);
      console.error('❌ Error Response:', error.response?.data);
      throw new Error('Failed to load growth analytics');
    }
  }

  async getRecentActivity(): Promise<{ activities: ActivityItem[] }> {
    try {
      console.log('🚀 Calling Recent Activity API...');
      const response = await api.get('/super-admin/recent-activity');
      console.log('✅ Recent Activity Response:', response);
      console.log('✅ Recent Activity Data:', response.data);
      
      if (!response.data || !response.data.data) {
        console.error('❌ Invalid activity response structure:', response.data);
        throw new Error('Invalid activity API response structure');
      }
      
      return response.data.data; // ✅ NOTICE: .data.data (nested)
    } catch (error: any) {
      console.error('❌ Recent Activity API Error:', error);
      console.error('❌ Error Response:', error.response?.data);
      throw new Error('Failed to load recent activities');
    }
  }

  async getOrganizations(page: number = 1, limit: number = 10): Promise<OrganizationsResponse> {
    try {
      console.log('🚀 Calling Organizations API...');
      const response = await api.get(`/super-admin/organizations?page=${page}&limit=${limit}`);
      console.log('✅ Organizations Response:', response);
      console.log('✅ Organizations Data:', response.data);
      
      if (!response.data || !response.data.data) {
        console.error('❌ Invalid organizations response structure:', response.data);
        throw new Error('Invalid organizations API response structure');
      }
      
      return response.data.data; // ✅ NOTICE: .data.data (nested)
    } catch (error: any) {
      console.error('❌ Organizations API Error:', error);
      console.error('❌ Error Response:', error.response?.data);
      throw new Error('Failed to load organizations');
    }
  }


 /**
   * ✅ Enhanced Organizations List with Filters
   */
  async getOrganizationsAdvanced(queryString: string): Promise<{
    organizations: OrganizationData[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const response = await api.get(`/super-admin/organizations/advanced?${queryString}`);
      return response.data.data;
    } catch (error: any) {
      console.error('Advanced Organizations API failed:', error);
      throw new Error('Failed to load organizations');
    }
  }

  /**
   * ✅ Organizations Summary Stats
   */
  async getOrganizationsSummary(): Promise<OrganizationsSummary> {
    try {
      const response = await api.get('/super-admin/organizations/summary');
      return response.data.data;
    } catch (error: any) {
      console.error('Organizations Summary API failed:', error);
      throw new Error('Failed to load organizations summary');
    }
  }

  /**
   * ✅ Organization Detailed View
   */
  async getOrganizationDetails(id: string): Promise<{
    organization: OrganizationData;
    usage: any;
    recentActivity: any[];
    teamMembers: any[];
  }> {
    try {
      const response = await api.get(`/super-admin/organizations/${id}/details`);
      return response.data.data;
    } catch (error: any) {
      console.error('Organization Details API failed:', error);
      throw new Error('Failed to load organization details');
    }
  }
  /**
   * ✅ Combined Dashboard Data - Parallel API calls
   */
  async getDashboardData(): Promise<{
    stats: SuperAdminDashboardStats;
    growth: GrowthData;
    growthChart: GrowthDataPoint[];
    activities: ActivityItem[];
    organizations: OrganizationData[];
  }> {
    try {
      // ✅ Parallel API calls for better performance
      const [dashboardRes, growthRes, activityRes, orgsRes] = await Promise.all([
        this.getDashboardStats(),
        this.getGrowthAnalytics(),
        this.getRecentActivity(),
        this.getOrganizations(1, 5) // First 5 for dashboard
      ]);

      return {
        stats: dashboardRes.stats,
        growth: dashboardRes.growth,
        growthChart: growthRes.growthData,
        activities: activityRes.activities,
        organizations: orgsRes.organizations
      };
    } catch (error: any) {
      console.error('Combined Dashboard Data API failed:', error);
      throw new Error('Failed to load dashboard data');
    }
  }


  /**
   * ✅ Users Management APIs
   */
  async getUsersAdvanced(queryString: string): Promise<{
    users: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const response = await api.get(`/super-admin/users/advanced?${queryString}`);
      return response.data.data;
    } catch (error: any) {
      console.error('Advanced Users API failed:', error);
      throw new Error('Failed to load users');
    }
  }

  async getUsersSummary(): Promise<any> {
    try {
      const response = await api.get('/super-admin/users/summary');
      return response.data.data;
    } catch (error: any) {
      console.error('Users Summary API failed:', error);
      throw new Error('Failed to load users summary');
    }
  }

  async getUserDetails(id: string): Promise<any> {
    try {
      const response = await api.get(`/super-admin/users/${id}/details`);
      return response.data.data;
    } catch (error: any) {
      console.error('User Details API failed:', error);
      throw new Error('Failed to load user details');
    }
  }

  async updateUserStatus(id: string, status: string): Promise<any> {
    try {
      const response = await api.put(`/super-admin/users/${id}/status`, { status });
      return response.data.data;
    } catch (error: any) {
      console.error('Update User Status API failed:', error);
      throw new Error('Failed to update user status');
    }
  }

  async updateUserRole(id: string, role: string): Promise<any> {
    try {
      const response = await api.put(`/super-admin/users/${id}/role`, { role });
      return response.data.data;
    } catch (error: any) {
      console.error('Update User Role API failed:', error);
      throw new Error('Failed to update user role');
    }
  }

  async deleteUser(id: string): Promise<any> {
    try {
      const response = await api.delete(`/super-admin/users/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Delete User API failed:', error);
      throw new Error('Failed to delete user');
    }
  }


   /**
   * ✅ Business Intelligence APIs
   */
  async getBusinessMetrics() {
    try {
      const response = await api.get('/super-admin/business/metrics');
      return response.data.data;
    } catch (error: any) {
      console.error('Business Metrics API failed:', error);
      throw new Error('Failed to load business metrics');
    }
  }

  async getBusinessPlans() {
    try {
      const response = await api.get('/super-admin/business/plans');
      return response.data.data;
    } catch (error: any) {
      console.error('Business Plans API failed:', error);
      throw new Error('Failed to load subscription plans');
    }
  }

  async getRevenueTrends() {
    try {
      const response = await api.get('/super-admin/business/revenue-trends');
      return response.data.data;
    } catch (error: any) {
      console.error('Revenue Trends API failed:', error);
      throw new Error('Failed to load revenue trends');
    }
  }

  async getCustomerSegments() {
    try {
      const response = await api.get('/super-admin/business/customer-segments');
      return response.data.data;
    } catch (error: any) {
      console.error('Customer Segments API failed:', error);
      throw new Error('Failed to load customer segments');
    }
  }
}

export default new SuperAdminAPIService();
