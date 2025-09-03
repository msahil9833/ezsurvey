// File: src/pages/admin/Dashboard.tsx - CLEAN VERSION FOR NEW PAYMENT FLOW
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  DocumentTextIcon,
  UserIcon,
  ChartBarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ClockIcon,
  EyeIcon,
  CalendarIcon,
  PlusIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  ArrowTrendingUpIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  CreditCardIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
  BarChart, Bar, Legend
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import dashboardAPI from '../../api/dashboardAPI';
import toast from 'react-hot-toast';

// ✅ SAME INTERFACES (keeping existing)
interface DashboardStats {
  activeSurveys: number;
  totalResponses: number;
  completionRate: number;
  activeUsers: number;
  responsesToday: number;
  responseGrowth: number;
  averageTime: number;
  topPerformingSurvey: string;
  isNewOrganization: boolean;
  organizationAge?: number;
}

interface ResponseTrend {
  date: string;
  responses: number;
  completions: number;
  visitors: number;
  bounceRate: number;
}

interface SurveyPerformance {
  id: string;
  title: string;
  responses: number;
  completionRate: number;
  status: string;
  createdAt: string;
  trend: 'up' | 'down' | 'stable';
  avgTime: number;
}

interface TeamActivity {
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

const AdminDashboard: React.FC = () => {
  const { user, organization, isProfessional, isTrialUser } = useAuth();
  const navigate = useNavigate();

  // ✅ REMOVED: usePaymentSuccessHandler - not needed with fresh login approach
  // ✅ REMOVED: payment processing state - handled by logout → login flow

  // ✅ State management (keeping existing structure)
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [responseTrends, setResponseTrends] = useState<ResponseTrend[]>([]);
  const [surveyPerformance, setSurveyPerformance] = useState<SurveyPerformance[]>([]);
  const [teamActivity, setTeamActivity] = useState<TeamActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ SIMPLIFIED: Subscription status using context helpers
  const subscriptionStatus = useMemo(() => {
    if (!organization) return 'loading';
    
    if (isProfessional) return 'active';
    if (isTrialUser && !organization.hasTrialExpired) return 'trial';
    if (organization.hasTrialExpired) return 'expired';
    
    return 'unknown';
  }, [organization, isProfessional, isTrialUser]);

  // ✅ SIMPLIFIED: Plan features using context helpers
  const planFeatures = useMemo(() => {
    const currentPlan = organization?.currentPlanLevel || organization?.plan || 'trial';
    
    return {
      hasAdvancedAnalytics: isProfessional,
      hasTeamCollaboration: isProfessional || currentPlan === 'starter',
      hasCustomBranding: isProfessional,
      hasAPIAccess: isProfessional,
      isUnlimitedSurveys: currentPlan !== 'trial',
      maxSurveys: currentPlan === 'trial' ? 3 : currentPlan === 'starter' ? 10 : 999999,
      maxResponses: currentPlan === 'trial' ? 50 : currentPlan === 'starter' ? 1000 : 5000,
      currentPlan: currentPlan
    };
  }, [organization, isProfessional]);

  // ✅ Check if user is new (keeping existing logic)
  const isNewUser = useMemo(() => {
    if (!user?.createdAt) return false;
    const accountAge = Date.now() - new Date(user.createdAt).getTime();
    return accountAge < 24 * 60 * 60 * 1000; // 24 hours
  }, [user?.createdAt]);

  // ✅ ENHANCED: Check if user just upgraded (recent login after payment)
  const isRecentUpgrade = useMemo(() => {
    if (!isProfessional || !user?.lastLogin) return false;
    const loginTime = new Date(user.lastLogin).getTime();
    const now = Date.now();
    const timeSinceLogin = now - loginTime;
    // Show upgrade banner if logged in within last 5 minutes and is professional
    return timeSinceLogin < 5 * 60 * 1000; // 5 minutes
  }, [isProfessional, user?.lastLogin]);

  // ✅ Brand colors (keeping existing)
  const brandColors = {
    primary: '#3B82F6',      
    primaryLight: '#93C5FD', 
    primaryDark: '#1D4ED8',  
    gray: '#6B7280',         
    grayLight: '#9CA3AF',    
    grayDark: '#374151',     
    background: '#F9FAFB',   
    white: '#FFFFFF'
  };

  // ✅ REMOVED: Complex subscription update listeners - fresh login provides fresh data

  // ✅ SAME: Load dashboard data function
  const loadDashboardData = useCallback(async (showRefreshLoader = false) => {
    try {
      if (showRefreshLoader) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      console.log('🔧 Loading dashboard data...');

      // ✅ Try real API calls first
      try {
        const [
          statsResponse,
          trendsResponse,
          performanceResponse,
          activityResponse
        ] = await Promise.all([
          dashboardAPI.getOrganizationStats(),
          dashboardAPI.getResponseTrends(30),
          dashboardAPI.getSurveyPerformance(),
          dashboardAPI.getTeamActivity(10)
        ]);

        setStats(statsResponse.data);
        setResponseTrends(trendsResponse.data);
        setSurveyPerformance(performanceResponse.data);
        setTeamActivity(activityResponse.data);
        
        console.log('✅ Real dashboard data loaded');

      } catch (apiError) {
        console.log('⚠️ API calls failed, showing empty state for new organization');
        
        // ✅ Empty state for new organizations
        setStats({
          activeSurveys: organization?.currentSurveyCount || 0,
          totalResponses: organization?.currentResponseCount || 0,
          completionRate: 0,
          activeUsers: organization?.currentUserCount || 1,
          responsesToday: 0,
          responseGrowth: 0,
          averageTime: 0,
          topPerformingSurvey: '',
          isNewOrganization: true
        });
        
        setResponseTrends([]);
        setSurveyPerformance([]);
        setTeamActivity([]);
      }

      setLastRefresh(new Date());

    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('❌ Dashboard loading error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [organization]);

  // ✅ Load data when organization is available
  useEffect(() => {
    if (organization) {
      loadDashboardData();
    }
  }, [loadDashboardData]);

  // ✅ ENHANCED: One-time welcome message for recent upgrades
  useEffect(() => {
    if (isRecentUpgrade && isProfessional) {
      // Show welcome message once for recent professional upgrades
      const hasShownWelcome = sessionStorage.getItem('professionalWelcomeShown');
      if (!hasShownWelcome) {
        toast.success('🎉 Welcome to your Professional Plan! All premium features are now active.', {
          duration: 6000,
          position: 'top-center',
          style: {
            minWidth: '400px',
            textAlign: 'center',
            padding: '16px',
            borderRadius: '12px',
          }
        });
        sessionStorage.setItem('professionalWelcomeShown', 'true');
      }
    }
  }, [isRecentUpgrade, isProfessional]);

  // ✅ SAME: Helper components
  const InfoTooltip: React.FC<{ content: string }> = ({ content }) => (
    <div className="group relative inline-block">
      <QuestionMarkCircleIcon className="h-4 w-4 text-gray-400 hover:text-blue-500 cursor-help" />
      <div className="invisible group-hover:visible absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 text-xs text-white bg-gray-900 rounded-lg shadow-lg whitespace-nowrap">
        {content}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
      </div>
    </div>
  );

  // ✅ SAME: KPI Card component
  const KPICard: React.FC<{
    title: string;
    value: string | number;
    change?: number;
    trend?: 'up' | 'down' | 'stable';
    icon: React.ReactNode;
    onClick?: () => void;
    subtitle?: string;
    tooltip?: string;
  }> = ({ title, value, change, trend, icon, onClick, subtitle, tooltip }) => (
    <div 
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:border-blue-300' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="p-3 rounded-lg bg-blue-50">
            {icon}
          </div>
          <div className="ml-4">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium text-gray-600">{title}</p>
              {tooltip && <InfoTooltip content={tooltip} />}
            </div>
            <div className="flex items-baseline">
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              {subtitle && (
                <span className="ml-2 text-sm text-gray-500">{subtitle}</span>
              )}
            </div>
          </div>
        </div>
        {change !== undefined && change !== 0 && (
          <div className={`flex items-center text-sm font-medium ${
            trend === 'up' ? 'text-blue-600' : 
            trend === 'down' ? 'text-gray-500' : 'text-gray-500'
          }`}>
            {trend === 'up' && <ArrowUpIcon className="h-4 w-4 mr-1" />}
            {trend === 'down' && <ArrowDownIcon className="h-4 w-4 mr-1" />}
            <span>{Math.abs(change)}%</span>
          </div>
        )}
      </div>
    </div>
  );

  // ✅ SIMPLIFIED: Welcome message logic
  const getWelcomeMessage = () => {
    if (isNewUser) {
      return {
        title: `Welcome to EzSurvey, ${user?.firstName || 'User'}! 🎉`,
        subtitle: `Let's get started with ${organization?.name || 'your'}'s first survey`
      };
    } else if (isProfessional) {
      return {
        title: `Welcome back, ${user?.firstName || 'User'}! 👋`,
        subtitle: `Your Professional Plan is active with all premium features`
      };
    } else {
      return {
        title: `Welcome back, ${user?.firstName || 'User'}! 👋`,
        subtitle: `Here's what's happening with ${organization?.name || 'your'}'s surveys`
      };
    }
  };

  // ✅ SAME: Loading state
  if (loading && !stats) {
    return (
      <div className="px-6 py-8 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 h-32 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ✅ SAME: Error state
  if (error && !stats) {
    return (
      <div className="px-6 py-8 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-700 text-lg font-medium mb-2">Failed to load dashboard</p>
          <p className="text-red-600 mb-6">{error}</p>
          <button 
            onClick={() => loadDashboardData()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const welcomeMsg = getWelcomeMessage();

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      {/* ✅ REMOVED: Complex payment processing indicators */}
      
      {/* ✅ ENHANCED: Professional Plan Welcome Banner - Shows immediately after fresh login */}
      {isProfessional && organization && (
        <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-lg p-6 mb-8 text-white">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 mr-3" />
            <div>
              <h3 className="text-lg font-medium">
                🎉 Welcome to your {planFeatures.currentPlan.charAt(0).toUpperCase() + planFeatures.currentPlan.slice(1)} Plan!
              </h3>
              <p className="mt-1">
                All premium features are active • Next billing: {organization.nextBillingDate ? new Date(organization.nextBillingDate).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ✅ SAME: Trial warning */}
      {subscriptionStatus === 'trial' && organization?.trialDaysRemaining !== undefined && organization.trialDaysRemaining <= 3 && (
        <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-lg p-6 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-8 w-8 mr-3" />
              <div>
                <h3 className="text-lg font-medium">
                  ⚠️ Trial ending in {organization.trialDaysRemaining} day{organization.trialDaysRemaining !== 1 ? 's' : ''}!
                </h3>
                <p className="mt-1">
                  Upgrade now to keep your data and continue using all features
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/admin/upgrade')}
              className="bg-white text-orange-600 px-4 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      )}

      {/* ✅ ENHANCED: Header section */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {welcomeMsg.title}
          </h1>
          <p className="text-gray-600 mt-1">
            {welcomeMsg.subtitle}
          </p>
          {isProfessional && organization && (
            <div className="flex items-center mt-2 space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <ShieldCheckIcon className="h-3 w-3 mr-1" />
                {planFeatures.currentPlan.charAt(0).toUpperCase() + planFeatures.currentPlan.slice(1)} Plan Active
              </span>
              {planFeatures.hasAdvancedAnalytics && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Advanced Features Unlocked
                </span>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {/* ✅ SAME: Live updates toggle */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Live updates</span>
            <InfoTooltip content="Automatically refresh data as new survey responses come in" />
            <button
              onClick={() => setRealTimeEnabled(!realTimeEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                realTimeEnabled ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  realTimeEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          
          <button
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <SparklesIcon className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          
          <p className="text-xs text-gray-500">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* ✅ SAME: New user onboarding banner */}
      {stats?.isNewOrganization && (
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  🎯 Welcome to Your Survey Dashboard!
                </h3>
                <p className="text-blue-800 mb-4">
                  Your account is set up and ready. Create your first survey to start collecting valuable feedback from your community.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => navigate('/admin/surveys/new')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Create Your First Survey
                  </button>
                  <button
                    onClick={() => navigate('/demo/survey-builder')}
                    className="bg-white border border-blue-300 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                  >
                    Try Demo First
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ SAME: KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Active Surveys"
          value={stats?.activeSurveys ?? 0}
          icon={<DocumentTextIcon className="h-6 w-6 text-blue-600" />}
          onClick={() => navigate('/admin/surveys')}
          tooltip={`Surveys currently collecting responses (${planFeatures.maxSurveys === 999999 ? 'unlimited' : `${planFeatures.maxSurveys} max`})`}
          subtitle={subscriptionStatus === 'trial' ? `/${planFeatures.maxSurveys} limit` : undefined}
        />
        
        <KPICard
          title="Total Responses"
          value={stats?.totalResponses ?? 0}
          change={(stats?.activeSurveys ?? 0) > 0 ? (stats?.responseGrowth ?? 0) : undefined}
          trend={(stats?.responseGrowth ?? 0) > 0 ? 'up' : (stats?.responseGrowth ?? 0) < 0 ? 'down' : 'stable'}
          icon={<ChartBarIcon className="h-6 w-6 text-blue-600" />}
          tooltip={`All responses received (${planFeatures.maxResponses === 999999 ? 'unlimited' : planFeatures.maxResponses}/month limit)`}
        />
        
        <KPICard
          title="Completion Rate"
          value={stats?.completionRate ? `${stats.completionRate.toFixed(1)}%` : '0%'}
          icon={<ArrowTrendingUpIcon className="h-6 w-6 text-blue-600" />}
          tooltip="Average percentage of people who complete surveys after starting them"
        />
        
        <KPICard
          title="Today's Responses"
          value={stats?.responsesToday ?? 0}
          icon={<CalendarIcon className="h-6 w-6 text-blue-600" />}
          tooltip="New survey responses received today"
        />
      </div>

      {/* ✅ SAME: Charts or empty state */}
      {stats?.activeSurveys === 0 ? (
        // Empty state for new organizations
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <DocumentTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Surveys</h3>
            <p className="text-gray-600 mb-6">Create your first survey to start seeing response trends and analytics here.</p>
            <button
              onClick={() => navigate('/admin/surveys/new')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              disabled={subscriptionStatus === 'trial' && (stats?.activeSurveys || 0) >= planFeatures.maxSurveys}
            >
              <PlusIcon className="h-5 w-5 mr-2 inline" />
              {subscriptionStatus === 'trial' && (stats?.activeSurveys || 0) >= planFeatures.maxSurveys 
                ? 'Upgrade to Create More' 
                : 'Create Survey'
              }
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <UserIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Collaboration</h3>
            <p className="text-gray-600 mb-6">
              {planFeatures.hasTeamCollaboration 
                ? 'Invite team members to collaborate on surveys and see their activity here.'
                : 'Upgrade to Professional to unlock team collaboration features.'
              }
            </p>
            <button
              onClick={() => planFeatures.hasTeamCollaboration ? navigate('/admin/team') : navigate('/admin/upgrade')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <UserIcon className="h-5 w-5 mr-2 inline" />
              {planFeatures.hasTeamCollaboration ? 'Invite Team' : 'Upgrade Plan'}
            </button>
          </div>
        </div>
      ) : (
        // ✅ SAME: Charts section (keeping all existing chart code)
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Response Trends Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Response Trends (30 Days)</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={responseTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    stroke={brandColors.gray}
                    fontSize={12}
                  />
                  <YAxis stroke={brandColors.gray} fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="responses"
                    stroke={brandColors.primary}
                    fill={brandColors.primary}
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Survey Performance */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Survey Performance</h3>
            <div className="space-y-4">
              {surveyPerformance.slice(0, 5).map((survey) => (
                <div key={survey.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{survey.title}</h4>
                    <p className="text-sm text-gray-600">{survey.responses} responses</p>
                  </div>
                  <div className="text-sm text-blue-600 font-medium">
                    {survey.completionRate}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ✅ SAME: Action cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">Create New Survey</h3>
          <p className="text-blue-100 text-sm mb-4">
            {subscriptionStatus === 'trial' 
              ? `${stats?.activeSurveys || 0}/${planFeatures.maxSurveys} surveys used`
              : 'Start collecting feedback with our professional survey builder'
            }
          </p>
          <button
            onClick={() => navigate('/admin/surveys/new')}
            className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center"
            disabled={subscriptionStatus === 'trial' && (stats?.activeSurveys || 0) >= planFeatures.maxSurveys}
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            {subscriptionStatus === 'trial' && (stats?.activeSurveys || 0) >= planFeatures.maxSurveys 
              ? 'Upgrade to Create More' 
              : 'Get Started'
            }
          </button>
        </div>

        <div className="bg-gradient-to-br from-gray-500 to-gray-600 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">View Analytics</h3>
          <p className="text-gray-100 text-sm mb-4">
            {planFeatures.hasAdvancedAnalytics 
              ? 'Deep dive into your survey performance and insights'
              : 'Basic analytics available • Upgrade for advanced insights'
            }
          </p>
          <button
            onClick={() => navigate('/admin/analytics')}
            className="bg-white text-gray-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center"
          >
            <ChartBarIcon className="h-4 w-4 mr-2" />
            {planFeatures.hasAdvancedAnalytics ? 'Explore Data' : 'View Basic Analytics'}
          </button>
        </div>

        <div className="bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-2">
            {isProfessional ? 'Manage Team' : 'Upgrade Plan'}
          </h3>
          <p className="text-blue-100 text-sm mb-4">
            {isProfessional 
              ? 'Invite collaborators and manage permissions'
              : 'Unlock advanced features and team collaboration'
            }
          </p>
          <button
            onClick={() => navigate(isProfessional ? '/admin/team' : '/admin/upgrade')}
            className="bg-white text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center"
          >
            {isProfessional ? (
              <>
                <UserIcon className="h-4 w-4 mr-2" />
                Add Members
              </>
            ) : (
              <>
                <CreditCardIcon className="h-4 w-4 mr-2" />
                Upgrade Now
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
