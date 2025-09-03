// components/AdminLayout.tsx - COMPLETE VERSION WITH FIXES
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bars3Icon, BellIcon, CalendarIcon, ChartBarIcon, Cog6ToothIcon,
  DocumentTextIcon, ExclamationTriangleIcon, HomeIcon, PlusIcon,
  SparklesIcon, UsersIcon, XMarkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import trialService from '../api/trialService';
import { NotificationItem, useNotification } from '../context/NotificationContext';
import AdminNavbar from './AdminNavbar';
import toast from 'react-hot-toast';
import { usePaymentSuccessHandler } from '../hooks/usePaymentStatus';

const STORAGE_EVENTS = {
  SUBSCRIPTION_UPDATED: 'subscription-updated',
  AUTH_REFRESHED: 'auth-refreshed'
};

interface AdminLayoutState {
  sidebarOpen: boolean;
  loading: boolean;
  error: string | null;
  trialStatus: any | null;
  usageLimits: any | null;
  notifications: NotificationItem[];
  showNotifications: boolean;
  isTrackingUsage: boolean;
  lastRefresh: Date;
  showUpgradePrompt: boolean;
  showUsageDetails: boolean;
}

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, organization, refreshAuth, isProfessional, isTrialUser } = useAuth(); // ✅ ADDED HELPERS
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [state, setState] = useState<AdminLayoutState>({
    sidebarOpen: false,
    loading: true,
    error: null,
    trialStatus: null,
    usageLimits: null,
    notifications: [],
    showNotifications: false,
    isTrackingUsage: false,
    lastRefresh: new Date(),
    showUpgradePrompt: false,
    showUsageDetails: false
  });

  // ✅ FIXED: Use correct hook
  const { isProcessing, paymentStatus } = usePaymentSuccessHandler();

  // Generate notifications based on trial and usage data
  const generateNotifications = (trialData: any, usageData: any): NotificationItem[] => {
    const notifications: NotificationItem[] = [];
    
    // Trial notifications
    if (trialData?.isActive && !trialData?.isPremium && trialData?.daysRemaining !== undefined) {
      if (trialData.daysRemaining <= 1) {
        notifications.push({
          id: 'trial-ending-critical',
          type: 'trial',
          level: 'critical',
          message: 'Trial expires today!',
          description: 'Upgrade now to keep your data and continue using all features',
          unread: true,
          timestamp: new Date().toISOString(),
          actionRequired: true
        });
      } else if (trialData.daysRemaining <= 3) {
        notifications.push({
          id: 'trial-ending-soon',
          type: 'trial',
          level: 'high',
          message: `Trial ending in ${trialData.daysRemaining} days`,
          description: 'Consider upgrading to avoid service interruption',
          unread: true,
          timestamp: new Date().toISOString(),
          actionRequired: true
        });
      }
    }

    // Usage notifications
    if (usageData?.currentUsage) {
      Object.entries(usageData.currentUsage).forEach(([key, usage]: [string, any]) => {
        if (usage && typeof usage === 'object' && usage.percentage !== undefined) {
          if (usage.percentage >= 95) {
            notifications.push({
              id: `${key}-critical`,
              type: 'usage',
              level: 'critical',
              message: `${key.charAt(0).toUpperCase() + key.slice(1)} limit almost reached`,
              description: `${usage.current}/${usage.limit} used (${usage.percentage.toFixed(0)}%)`,
              unread: true,
              timestamp: new Date().toISOString(),
              actionRequired: true
            });
          } else if (usage.percentage >= 80) {
            notifications.push({
              id: `${key}-warning`,
              type: 'usage',
              level: 'medium',
              message: `Approaching ${key} limit`,
              description: `${usage.current}/${usage.limit} used (${usage.percentage.toFixed(0)}%)`,
              unread: true,
              timestamp: new Date().toISOString()
            });
          }
        }
      });
    }

    return notifications;
  };

  // Load trial and usage data
  const loadTrialData = useCallback(async (options: { showLoader?: boolean, bypassCache?: boolean } = {}) => {
    try {
      setState(prev => ({ 
        ...prev, 
        isTrackingUsage: options.showLoader ?? true, 
        error: null 
      }));

      if (user?.role === 'superAdmin') {
        setState(prev => ({
          ...prev,
          trialStatus: { isPremium: true },
          usageLimits: { unlimited: true },
          isTrackingUsage: false,
          loading: false
        }));
        return;
      }

      // ✅ KEEP ORIGINAL: Remove timestamp parameter as API doesn't accept it
      const [trialResponse, analyticsResponse] = await Promise.all([
        trialService.getTrialStatus(),
        trialService.getTrialAnalytics()
      ]);

      const notifications = generateNotifications(trialResponse.data, analyticsResponse.data);

      setState(prev => ({
        ...prev,
        trialStatus: trialResponse.data,
        usageLimits: analyticsResponse.data,
        notifications,
        isTrackingUsage: false,
        loading: false,
        lastRefresh: new Date()
      }));

    } catch (error: any) {
      console.error('❌ Trial data load error:', error);
      setState(prev => ({ 
        ...prev, 
        error: error.message || "Failed to load trial data",
        isTrackingUsage: false,
        loading: false
      }));
    }
  }, [user?.role]);

  // Load data on mount and set up polling
  useEffect(() => {
    if (user && organization) {
      loadTrialData();
      const interval = setInterval(() => loadTrialData({ showLoader: false }), 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [loadTrialData, user, organization]);

  // Sidebar navigation with memoization
  const sidebarNavigation = useMemo(() => [
    {
      name: "Dashboard",
      href: "/admin",
      icon: HomeIcon,
      current: location.pathname === "/admin",
    },
    {
      name: "Surveys",
      href: "/admin/surveys", 
      icon: DocumentTextIcon,
      current: location.pathname.startsWith("/admin/surveys"),
    },
    {
      name: "Analytics",
      href: "/admin/analytics",
      icon: ChartBarIcon,
      current: location.pathname.startsWith("/admin/analytics"),
    },
    {
      name: "Team",
      href: "/admin/team",
      icon: UsersIcon,
      current: location.pathname.startsWith("/admin/team"),
    },
    {
      name: "Settings",
      href: "/admin/settings",
      icon: Cog6ToothIcon,
      current: location.pathname.startsWith("/admin/settings"),
    },
  ], [location.pathname]);

  // Trial Banner Component
  const TrialBanner = () => {
    // ✅ ENHANCED: Use AuthContext helpers for better logic
    if (!state.trialStatus || 
        state.trialStatus.isPremium || 
        user?.role === 'superAdmin' ||
        isProfessional) {
      return null;
    }

    const { isActive, daysRemaining, warningLevel } = state.trialStatus;
    
    if (!isActive || daysRemaining === undefined) return null;

    const warningColors: Record<string, string> = {
      none: 'from-blue-500 to-blue-600',
      low: 'from-blue-500 to-blue-600', 
      medium: 'from-amber-500 to-amber-600',
      high: 'from-orange-500 to-orange-600',
      critical: 'from-red-500 to-red-600'
    };

    return (
      <div className={`bg-gradient-to-r ${warningColors[warningLevel] || 'from-blue-500 to-blue-600'} text-white px-6 py-3`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg mr-3">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold">
                🎯 Trial Active - {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining
              </p>
              <p className="text-sm opacity-90">
                {daysRemaining <= 3 ? 'Trial ending soon! Upgrade to keep your data.' : 'Exploring all features'}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/admin/upgrade')}
            className="bg-white text-gray-900 px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    );
  };

  // Usage Progress Component
  const UsageProgress = () => {
    // ✅ ENHANCED: Use AuthContext helpers
    if (user?.role === 'superAdmin' || 
        isProfessional ||
        state.usageLimits?.unlimited) {
      return null;
    }

    if (!state.usageLimits) {
      return (
        <div className="px-4 mb-6">
          <div className="text-xs font-medium text-gray-500 mb-2">Usage Limits</div>
          <div className="text-xs text-gray-400">Loading usage data...</div>
        </div>
      );
    }

    const { currentUsage } = state.usageLimits;
    let usageData: Record<string, { current: number; limit: number; percentage: number }> = {};

    if (currentUsage && typeof currentUsage === 'object') {
      usageData = currentUsage;
    }

    return (
      <div className="px-4 mb-6">
        <div className="text-xs font-medium text-gray-500 mb-2 flex items-center justify-between">
          <span>Usage Limits</span>
          {state.isTrackingUsage && (
            <span className="text-blue-600 animate-pulse">Updating...</span>
          )}
        </div>
        
        {Object.keys(usageData).length > 0 ? (
          Object.entries(usageData).map(([key, data]: [string, any]) => {
            if (!data || data.current === undefined || data.limit === undefined) {
              return null;
            }

            const isNearLimit = data.percentage >= 80;
            const isAtLimit = data.percentage >= 100;
            
            return (
              <div key={key} className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 capitalize flex items-center">
                    {key}
                    {isAtLimit && <ExclamationTriangleIcon className="h-3 w-3 text-red-500 ml-1" />}
                  </span>
                  <span className={`font-medium ${
                    isAtLimit ? 'text-red-600' :
                    isNearLimit ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {data.current}/{data.limit}
                  </span>
                </div>
                <div className="bg-gray-200 rounded-full h-1.5">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      isAtLimit ? 'bg-red-500' :
                      isNearLimit ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(data.percentage, 100)}%` }}
                  />
                </div>
                {isAtLimit && (
                  <p className="text-xs text-red-600 mt-1">
                    🚫 Limit reached!
                  </p>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-xs text-gray-400">
            No usage data available
          </div>
        )}
      </div>
    );
  };

  // Notification Dropdown Component  
  const NotificationDropdown = () => {
    const { notifications, dismissNotification, markAsRead } = useNotification();
    
    if (!state.showNotifications) return null;

    // ✅ FIXED: Added explicit type annotation for notification parameter
    const unreadCount = notifications.filter((n: NotificationItem) => n.unread).length;

    return (
      <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-50">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-900">
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </h3>
            <button
              onClick={() => setState(prev => ({ ...prev, showNotifications: false }))}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
          
          {notifications.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {/* ✅ FIXED: Added explicit type annotation for notification parameter */}
              {notifications.map((notification: NotificationItem) => (
                <div 
                  key={notification.id} 
                  className={`p-3 rounded-lg border ${
                    notification.level === 'critical' ? 'bg-red-50 border-red-200' :
                    notification.level === 'high' ? 'bg-orange-50 border-orange-200' :
                    notification.level === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                    'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="mr-2 mt-0.5">
                      {notification.level === 'critical' && <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />}
                      {notification.level === 'high' && <ExclamationTriangleIcon className="h-4 w-4 text-orange-500" />}
                      {notification.level === 'medium' && <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500" />}
                      {notification.level === 'low' && <BellIcon className="h-4 w-4 text-blue-500" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {notification.message}
                      </p>
                      {notification.description && (
                        <p className="text-xs text-gray-600 mt-1">
                          {notification.description}
                        </p>
                      )}
                      {notification.actionRequired && (
                        <button
                          onClick={() => {
                            navigate('/admin/upgrade');
                            setState(prev => ({ ...prev, showNotifications: false }));
                          }}
                          className="text-xs text-indigo-600 hover:text-indigo-800 mt-1 font-medium"
                        >
                          Take Action →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-4">No notifications</p>
          )}
        </div>
      </div>
    );
  };

  // ✅ ENHANCED: Handle payment status updates  
  useEffect(() => {
    const handleSubscriptionUpdate = () => {
      console.log('📡 AdminLayout subscription update received');
      loadTrialData({ showLoader: false });
    };

    window.addEventListener(STORAGE_EVENTS.SUBSCRIPTION_UPDATED, handleSubscriptionUpdate);
    window.addEventListener('subscription-updated', handleSubscriptionUpdate);
    window.addEventListener('auth-refreshed', handleSubscriptionUpdate);
    
    return () => {
      window.removeEventListener(STORAGE_EVENTS.SUBSCRIPTION_UPDATED, handleSubscriptionUpdate);
      window.removeEventListener('subscription-updated', handleSubscriptionUpdate);
      window.removeEventListener('auth-refreshed', handleSubscriptionUpdate);
    };
  }, [loadTrialData]);

  // ✅ ENHANCED: Handle subscription updates with better event handling
  useEffect(() => {
    const handleSubscriptionUpdate = (event: CustomEvent) => {
      console.log('📡 Subscription update received:', event.detail);
      
      // Force reload trial data
      loadTrialData({ showLoader: false, bypassCache: true });
      
      // Show success message briefly
      if (event.detail?.organization?.plan === 'professional') {
        toast.success('🎉 Subscription activated successfully!');
      }
    };

    const handleForceRefresh = () => {
      console.log('🔄 Force refresh event received');
      window.location.reload();
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'authOrganization' && event.newValue) {
        const newOrg = JSON.parse(event.newValue);
        console.log('📦 localStorage authOrganization changed:', newOrg);
        
        // Check if subscription became active
        if (newOrg.subscriptionStatus === 'active' && organization?.subscriptionStatus !== 'active') {
          console.log('🎉 Subscription activation detected via localStorage');
          loadTrialData({ showLoader: false });
        }
      }
    };

    window.addEventListener('subscription-updated', handleSubscriptionUpdate as EventListener);
    window.addEventListener('force-refresh', handleForceRefresh);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('subscription-updated', handleSubscriptionUpdate as EventListener);
      window.removeEventListener('force-refresh', handleForceRefresh);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [organization, loadTrialData]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ ENHANCED: Payment Processing Indicator */}
      {(isProcessing || paymentStatus === 'processing') && (
        <div className="bg-blue-600 text-white px-4 py-2 text-center text-sm font-medium">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
            Processing your subscription upgrade...
          </div>
        </div>
      )}

      {/* Trial Status Banner */}
      {/* <TrialBanner /> */}
      <AdminNavbar/>

      {/* Layout Container */}
      <div className="flex min-h-[calc(100vh-3.5rem)]">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:top-14 md:bottom-0">
          <div className="flex flex-col flex-1 bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
            {/* Quick Actions */}
            <div className="px-4 mb-6">
              <button
                onClick={() => navigate("/admin/surveys/new")}
                className="w-full flex items-center justify-center px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Survey
              </button>
            </div>

            {/* Usage Indicators */}
            <UsageProgress />

            {/* Navigation Menu */}
            <nav className="flex-1 px-3 space-y-1">
              {sidebarNavigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    item.current
                      ? "bg-indigo-50 text-indigo-700 border-r-2 border-indigo-500"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <item.icon
                    className={`mr-3 flex-shrink-0 h-5 w-5 ${
                      item.current ? "text-indigo-500" : "text-gray-400"
                    }`}
                  />
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Organization Info */}
            <div className="flex-shrink-0 px-5 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-3 group">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-base">
                    {organization?.name?.charAt(0).toUpperCase() || "O"}
                  </span>
                </div>
                <div className="flex-1 overflow-hidden">
                  <h1 className="text-sm font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                    {organization?.name || "Organization"}
                  </h1>
                  <div className="flex items-center space-x-2">
                    <p className="text-xs text-gray-500 capitalize">
                      {organization?.plan || "Free"} Plan
                    </p>
                    {/* ✅ FIXED: Added explicit type annotation */}
                    {state.notifications.filter((n: NotificationItem) => n.unread).length > 0 && (
                      <div className="relative">
                        <button
                          onClick={() => setState(prev => ({ ...prev, showNotifications: !prev.showNotifications }))}
                          className="p-1 relative"
                        >
                          <BellIcon className="h-4 w-4 text-gray-400 hover:text-indigo-600" />
                          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                            {state.notifications.filter((n: NotificationItem) => n.unread).length}
                          </span>
                        </button>
                        <NotificationDropdown />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Sidebar */}
        {state.sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-gray-600 bg-opacity-75"
              onClick={() => setState(prev => ({ ...prev, sidebarOpen: false }))}
            />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  onClick={() => setState(prev => ({ ...prev, sidebarOpen: false }))}
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                >
                  <XMarkIcon className="h-6 w-6 text-white" />
                </button>
              </div>

              <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                <UsageProgress />
                
                <nav className="px-3 space-y-1">
                  {sidebarNavigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`group flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        item.current
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                      onClick={() => setState(prev => ({ ...prev, sidebarOpen: false }))}
                    >
                      <item.icon
                        className={`mr-3 flex-shrink-0 h-5 w-5 ${
                          item.current ? "text-indigo-500" : "text-gray-400"
                        }`}
                      />
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 md:ml-64">
          <main className="w-full">{children}</main>
        </div>
      </div>

      {/* Mobile menu toggle */}
      <button
        onClick={() => setState(prev => ({ ...prev, sidebarOpen: true }))}
        className="md:hidden fixed bottom-6 right-6 z-50 p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors"
      >
        <Bars3Icon className="h-6 w-6" />
      </button>
    </div>
  );
};

export default AdminLayout;
