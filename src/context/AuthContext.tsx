// context/AuthContext.tsx - ENHANCED WITH TOAST LOGOUT
import { useState, useContext, createContext, useEffect } from 'react';
import authService, { LoginRequest, RegisterRequest, AuthResponse, GoogleAuthRequest } from '../api/authService';
import toast from 'react-hot-toast';

// ✅ SAME TYPES (keeping all existing interfaces)
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'editor' | 'viewer' | 'superAdmin';
  organizationId: string;
  avatarUrl?: string;
  provider?: string;
  createdAt?: string;
  lastLogin?: string;
  status?: string;
}

export interface Organization {
  id: string;
  name: string;
  description?: string;
  plan: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  settings?: any;
  billingEmail?: string;
  countryCode?: string;
  logoUrl?: string;
  website?: string;

  // Subscription fields
  autoRenewal: boolean;
  currentPlanLevel: string;
  subscriptionStatus: string;
  billingCycle?: string;
  nextBillingDate?: string;
  subscriptionEnds?: string;
  subscriptionStarted?: string;

  // Trial fields
  isTrialActive: boolean;
  hasTrialExpired: boolean;
  trialDaysRemaining: number;
  trialStartDate: string;
  trialEndDate?: string;
  trialConvertedAt?: string;

  // Usage fields
  currentSurveyCount: number;
  currentResponseCount: number;
  currentUserCount: number;
  currentStorageUsed: string;

  // Limits
  hasHitSurveyLimit: boolean;
  hasHitResponseLimit: boolean;
  hasHitUserLimit: boolean;
  hasHitStorageLimit: boolean;

  // Payment fields
  stripeCustomerId?: string;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
  lastPaymentStatus?: string;
  paymentFailureCount: number;
}

interface AuthContextType {
  user: User | null;
  organization: Organization | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Auth methods
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterRequest) => Promise<void>;
  loginWithGoogle: (session: any) => Promise<void>;
  registerWithGoogle: (session: any) => Promise<void>;
  logout: (options?: { silent?: boolean; showMessage?: boolean }) => void;

  // Refresh method
  refreshAuth: (options?: { 
    showLoader?: boolean; 
    forceUpdate?: boolean; 
    bypassCache?: boolean;
  }) => Promise<void>;

  // Helper getters
  isProfessional: boolean;
  isTrialUser: boolean;
}

// ---------------- CONTEXT ----------------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ---------------- HELPERS ----------------
const normalizeOrganization = (org: Partial<Organization>): Organization => ({
  id: org.id || '',
  name: org.name || '',
  plan: org.plan || 'trial',
  status: org.status || 'active',
  createdAt: org.createdAt || new Date().toISOString(),
  updatedAt: org.updatedAt || new Date().toISOString(),
  
  // Subscription defaults
  autoRenewal: org.autoRenewal ?? false,
  currentPlanLevel: org.currentPlanLevel || org.plan || 'trial',
  subscriptionStatus: org.subscriptionStatus || 'inactive',
  
  // Trial defaults
  isTrialActive: org.isTrialActive ?? (org.plan === 'trial'),
  hasTrialExpired: org.hasTrialExpired ?? false,
  trialDaysRemaining: org.trialDaysRemaining ?? 0,
  trialStartDate: org.trialStartDate || new Date().toISOString(),
  
  // Usage defaults
  currentSurveyCount: org.currentSurveyCount ?? 0,
  currentResponseCount: org.currentResponseCount ?? 0,
  currentUserCount: org.currentUserCount ?? 1,
  currentStorageUsed: org.currentStorageUsed || '0',
  
  // Limits defaults
  hasHitSurveyLimit: org.hasHitSurveyLimit ?? false,
  hasHitResponseLimit: org.hasHitResponseLimit ?? false,
  hasHitUserLimit: org.hasHitUserLimit ?? false,
  hasHitStorageLimit: org.hasHitStorageLimit ?? false,
  
  // Payment defaults
  paymentFailureCount: org.paymentFailureCount ?? 0,
  
  // Override with actual values
  ...org,
});

const storeAuthData = (token: string, user: User, organization: Partial<Organization>) => {
  localStorage.setItem('authToken', token);
  localStorage.setItem('authUser', JSON.stringify(user));
  localStorage.setItem('authOrganization', JSON.stringify(organization));
};

// ---------------- PROVIDER ----------------
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper getters
  const isProfessional = organization?.plan === 'professional' && 
                        organization?.subscriptionStatus === 'active';
  const isTrialUser = organization?.isTrialActive || organization?.plan === 'trial';

  // Load existing session
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');
    const storedOrg = localStorage.getItem('authOrganization');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      if (storedOrg) {
        const parsedOrg = normalizeOrganization(JSON.parse(storedOrg));
        setOrganization(parsedOrg);
      }
    }
    setIsLoading(false);
  }, []);

  // ✅ SAME: Event listeners (keeping existing)
  useEffect(() => {
    const handleSubscriptionUpdate = (event: CustomEvent) => {
      console.log('📡 Subscription update event received:', event.detail);
      
      if (event.detail.organization) {
        const updatedOrg = normalizeOrganization(event.detail.organization);
        setOrganization(updatedOrg);
        localStorage.setItem('authOrganization', JSON.stringify(event.detail.organization));
        
        console.log('✅ Organization updated from subscription event:', {
          plan: updatedOrg.plan,
          subscriptionStatus: updatedOrg.subscriptionStatus
        });
      }

      if (event.detail.user) {
        setUser(event.detail.user);
        localStorage.setItem('authUser', JSON.stringify(event.detail.user));
      }
    };

    const events = ['subscription-updated', 'auth-refreshed', 'payment-success'];
    events.forEach(eventType => {
      window.addEventListener(eventType, handleSubscriptionUpdate as EventListener);
    });

    return () => {
      events.forEach(eventType => {
        window.removeEventListener(eventType, handleSubscriptionUpdate as EventListener);
      });
    };
  }, []);

  // ✅ SAME: Storage event listener (keeping existing)
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'authOrganization' && event.newValue) {
        try {
          const updatedOrg = normalizeOrganization(JSON.parse(event.newValue));
          setOrganization(updatedOrg);
          console.log('🔄 Organization synced from storage:', updatedOrg.plan);
        } catch (error) {
          console.error('Error parsing storage organization:', error);
        }
      }
      
      if (event.key === 'authUser' && event.newValue) {
        try {
          setUser(JSON.parse(event.newValue));
        } catch (error) {
          console.error('Error parsing storage user:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ✅ SAME: Auth methods (keeping existing)
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await authService.login({ email, password });
      storeAuthData(response.token, response.user, response.organization);
      setToken(response.token);
      setUser(response.user);
      setOrganization(normalizeOrganization(response.organization));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: RegisterRequest) => {
    setIsLoading(true);
    try {
      const response: AuthResponse = await authService.register(userData);
      storeAuthData(response.token, response.user, response.organization);
      setToken(response.token);
      setUser(response.user);
      setOrganization(normalizeOrganization(response.organization));
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (session: any) => {
    setIsLoading(true);
    try {
      const { user: supabaseUser } = session;
      const googleAuthData: GoogleAuthRequest = {
        googleId: supabaseUser.id,
        email: supabaseUser.email,
        firstName: supabaseUser.user_metadata.full_name?.split(' ')[0] || supabaseUser.email.split('@')[0],
        lastName: supabaseUser.user_metadata.full_name?.split(' ').slice(1).join(' ') || '',
        avatarUrl: supabaseUser.user_metadata.avatar_url,
        provider: 'google',
      };

      const response: AuthResponse = await authService.loginWithGoogle(googleAuthData);
      storeAuthData(response.token, response.user, response.organization);
      setToken(response.token);
      setUser(response.user);
      setOrganization(normalizeOrganization(response.organization));
    } finally {
      setIsLoading(false);
    }
  };

  const registerWithGoogle = async (session: any) => {
    setIsLoading(true);
    try {
      const { user: supabaseUser } = session;
      const googleRegisterData = {
        googleId: supabaseUser.id,
        email: supabaseUser.email,
        firstName: supabaseUser.user_metadata.full_name?.split(' ')[0] || supabaseUser.email.split('@')[0],
        lastName: supabaseUser.user_metadata.full_name?.split(' ').slice(1).join(' ') || '',
        avatarUrl: supabaseUser.user_metadata.avatar_url,
        provider: 'google' as const,
        organizationName: `${supabaseUser.user_metadata.full_name || supabaseUser.email.split('@')[0]}'s Organization`,
      };

      const response: AuthResponse = await authService.registerWithGoogle(googleRegisterData);
      storeAuthData(response.token, response.user, response.organization);
      setToken(response.token);
      setUser(response.user);
      setOrganization(normalizeOrganization(response.organization));
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ ENHANCED: Logout with options for payment success flow
  const logout = (options?: { silent?: boolean; showMessage?: boolean }) => {
  const { silent = false, showMessage = true } = options || {};
  
  console.log('🚪 LOGOUT FUNCTION CALLED...', { silent, showMessage }); // ✅ DEBUG LOG
  
  try {
    // Clear backend session
    authService.logout().catch(e => console.log('Backend logout error:', e));
    
    // Clear all localStorage data
    console.log('🧹 Clearing localStorage...'); // ✅ DEBUG LOG
    localStorage.clear();
    
    // Clear sessionStorage too
    sessionStorage.clear();
    
    // Clear React state
    console.log('🔄 Clearing React state...'); // ✅ DEBUG LOG
    setUser(null);
    setOrganization(null);
    setToken(null);
    
    // Show logout message
    if (!silent && showMessage) {
      toast.success('Logged out successfully', { 
        duration: 2000,
        position: 'bottom-center' 
      });
    }
    
    console.log('✅ LOGOUT COMPLETED SUCCESSFULLY'); // ✅ DEBUG LOG
    
  } catch (error) {
    console.error('❌ Logout error:', error);
  }
};

  // ✅ SAME: Refresh auth method (keeping existing)
  const refreshAuth = async (options?: { 
    showLoader?: boolean; 
    forceUpdate?: boolean; 
    bypassCache?: boolean;
  }) => {
    const { 
      showLoader = false, 
      forceUpdate = false,
      bypassCache = false 
    } = options || {};
    
    if (showLoader) setIsLoading(true);

    try {
      console.log('🔄 Refreshing auth data...', { forceUpdate, bypassCache });

      const authData: AuthResponse = forceUpdate || bypassCache 
        ? await authService.forceRefreshAuth()
        : await authService.getCurrentUser();
      
      // Update React state
      setUser(authData.user);
      const updatedOrg = normalizeOrganization(authData.organization);
      setOrganization(updatedOrg);
      
      // Force update localStorage
      localStorage.setItem('authUser', JSON.stringify(authData.user));
      localStorage.setItem('authOrganization', JSON.stringify(authData.organization));
      
      console.log('✅ Auth refreshed successfully:', {
        plan: updatedOrg.plan,
        subscriptionStatus: updatedOrg.subscriptionStatus,
        isTrialActive: updatedOrg.isTrialActive,
        forceUpdate
      });

      // Dispatch event for UI updates if forced
      if (forceUpdate) {
        window.dispatchEvent(new CustomEvent('auth-refreshed', {
          detail: { 
            organization: authData.organization,
            user: authData.user,
            timestamp: Date.now()
          }
        }));
      }
      
    } catch (error) {
      console.error('❌ Auth refresh failed:', error);
      
      // Handle 401 - token expired
      if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' && 
          (error.message.includes('401') || error.message.includes('unauthorized'))) {
        console.warn('Auth token expired, logging out');
        logout({ silent: true });
        return;
      }
      
      // Don't logout on force refresh failures
      if (!forceUpdate) {
        console.warn('Auth refresh failed, but not forcing logout');
      }
    } finally {
      if (showLoader) setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    organization,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    register,
    loginWithGoogle,
    registerWithGoogle,
    logout,
    refreshAuth,
    isProfessional,
    isTrialUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
