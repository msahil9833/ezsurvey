// src/api/authService.ts - ENHANCED VERSION
import api from './axios';
import { UserRole } from '../types/auth';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  role?: UserRole;
  isSuperAdmin?: boolean;
}

export interface GoogleRegisterRequest {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  provider: 'google';
  organizationName: string;
}

export interface GoogleAuthRequest {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  provider: 'google';
}

export interface AuthResponse {
  message: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    organizationId: string;
    avatarUrl?: string;
    provider?: string;
    createdAt?: string;
    lastLogin?: string;
    status?: string;
  };
  organization: {
    id: string;
    name: string;
    plan: string;
    subscriptionStatus: string;
    isTrialActive: boolean;
    currentPlanLevel: string;
    trialDaysRemaining: number;
    // All other organization fields...
    [key: string]: any;
  };
  token: string;
  success?: boolean;
}

// ✅ NEW: Stripe Payment Success Request
export interface PaymentSuccessRequest {
  session_id: string;
}

export interface PaymentSuccessResponse {
  message: string;
  data: {
    id: string;
    status: string;
    payment_status: string;
    amount_total: number;
    organizationId: string;
    planName: string;
    success: boolean;
  };
}

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', userData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async loginWithGoogle(googleData: GoogleAuthRequest): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/google', googleData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async registerWithGoogle(googleData: GoogleRegisterRequest): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/google-register', googleData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // ✅ NEW: Get current user - Normal refresh
  async getCurrentUser(): Promise<AuthResponse> {
    try {
      const response = await api.get<AuthResponse>('/auth/me');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // ✅ NEW: Force refresh auth - Cache busting
  async forceRefreshAuth(): Promise<AuthResponse> {
    try {
      const timestamp = Date.now();
      const response = await api.get<AuthResponse>(`/auth/me?_refresh=${timestamp}&_force=true`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
          'X-Force-Refresh': 'true'
        }
      });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  // ✅ NEW: Handle payment success
  async handlePaymentSuccess(paymentData: PaymentSuccessRequest): Promise<PaymentSuccessResponse> {
    try {
      const response = await api.post<PaymentSuccessResponse>('/stripe/handle-success', paymentData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  async logout(): Promise<void> {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('authOrganization');
  }

  // Enhanced error handling method
  private handleError(error: any): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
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

export default new AuthService();
