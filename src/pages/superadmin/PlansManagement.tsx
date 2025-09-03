// src/pages/superadmin/PlansManagement.tsx - CLIENT SPEC EXACT MATCH
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChartBarIcon,
  ChartPieIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  StarIcon,
  UsersIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

// ✅ EXACT CLIENT SPECIFICATIONS
interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceAnnual: number;
  priceAnnualMonthly: number; // Annual price divided by 12
  billingCycle: string;
  features: {
    surveysPerMonth: string;
    responsesPerMonth: number;
    questionsPerSurvey: string;
    multilingualSurveys: string;
    surveyLogic: string;
    branding: string;
    customDomain: boolean;
    customDomainExample?: string;
    embeddedSurveys: string;
    templates: string;
    advancedQuestions: string;
    fileUploadMedia: boolean;
    analyticsCharts: string;
    dataExport: string;
    rShinyDashboard: boolean;
    rShinyHours?: number;
    integrations: string;
    usersSeats: number;
    collaborationTools: string;
    surveyEmailSending: number;
    surveyAccessControls: string;
    support: boolean;
    supportDetails?: string;
    conciergeAccess: boolean;
    conciergeDetails?: string;
  };
  subscribers: number;
  revenue: number;
  growthRate: number;
  churnRate: number;
  conversionRate: number;
  isActive: boolean;
  isPopular?: boolean;
  badge?: string;
  badgeColor?: string;
  createdAt: string;
}

interface BusinessMetrics {
  totalMRR: number;
  totalARR: number;
  churnRate: number;
  ltv: number;
  cac: number;
  revenueGrowth: number;
  conversionRate: number;
  averageRevenuePerUser: number;
}

interface RevenueData {
  month: string;
  basic: number;
  essential: number;
  pro: number;
  total: number;
  newSubscriptions: number;
  churn: number;
  upgrades: number;
  downgrades: number;
}

const PlansManagement: React.FC = () => {
  // ✅ STATE MANAGEMENT
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '12m'>('30d');
  
  const [planMetrics, setPlanMetrics] = useState<BusinessMetrics>({
    totalMRR: 0,
    totalARR: 0,
    churnRate: 0,
    ltv: 0,
    cac: 0,
    revenueGrowth: 0,
    conversionRate: 0,
    averageRevenuePerUser: 0
  });

  // ✅ EXACT CLIENT SPECIFICATION PLANS
  const [plans, setPlans] = useState<SubscriptionPlan[]>([
    {
      id: 'basic',
      name: 'Basic',
      description: 'Perfect for small organizations getting started with surveys',
      priceMonthly: 17,
      priceAnnual: 144,
      priceAnnualMonthly: 12,
      billingCycle: 'monthly',
      features: {
        surveysPerMonth: 'Unlimited',
        responsesPerMonth: 2000,
        questionsPerSurvey: 'Up to 30',
        multilingualSurveys: '2 Languages',
        surveyLogic: 'Basic Logic',
        branding: 'Add Logo',
        customDomain: false,
        embeddedSurveys: 'Website/Email Embed',
        templates: '10 Prebuilt',
        advancedQuestions: 'Standard Types',
        fileUploadMedia: false,
        analyticsCharts: 'Basic Charts',
        dataExport: 'CSV/XLS',
        rShinyDashboard: false,
        integrations: 'None',
        usersSeats: 1,
        collaborationTools: 'None',
        surveyEmailSending: 1000,
        surveyAccessControls: 'Password-Protect',
        support: false,
        conciergeAccess: false
      },
      subscribers: 2847,
      revenue: 48399,
      growthRate: 12.3,
      churnRate: 3.2,
      conversionRate: 23.4,
      isActive: true,
      createdAt: '2024-01-01'
    },
    {
      id: 'essential',
      name: 'Essential',
      description: 'Best for growing organizations with advanced survey needs',
      priceMonthly: 57,
      priceAnnual: 480,
      priceAnnualMonthly: 40,
      billingCycle: 'monthly',
      features: {
        surveysPerMonth: 'Unlimited',
        responsesPerMonth: 5000,
        questionsPerSurvey: 'Up to 100',
        multilingualSurveys: 'Up to 10 Languages',
        surveyLogic: 'Advanced Logic',
        branding: 'Add Logo + Remove Footer',
        customDomain: false,
        embeddedSurveys: 'Website/Email Embed + iFrame',
        templates: '30+ Sector Templates',
        advancedQuestions: 'Advanced Widgets',
        fileUploadMedia: true,
        analyticsCharts: 'Cross-tabs + Comparisons',
        dataExport: 'CSV/XLS + SPSS',
        rShinyDashboard: false,
        integrations: 'Zapier, Sheets',
        usersSeats: 3,
        collaborationTools: 'Shared Editing',
        surveyEmailSending: 5000,
        surveyAccessControls: 'Invite-only Access',
        support: false,
        conciergeAccess: false
      },
      subscribers: 1234,
      revenue: 70338,
      growthRate: 18.7,
      churnRate: 2.1,
      conversionRate: 31.2,
      isActive: true,
      isPopular: true,
      badge: 'Most Popular',
      badgeColor: 'bg-blue-500',
      createdAt: '2024-01-01'
    },
    {
      id: 'pro',
      name: 'Pro',
      description: 'Full-featured enterprise solution for large organizations',
      priceMonthly: 129,
      priceAnnual: 1188,
      priceAnnualMonthly: 99,
      billingCycle: 'monthly',
      features: {
        surveysPerMonth: 'Unlimited',
        responsesPerMonth: 10000,
        questionsPerSurvey: 'Unlimited',
        multilingualSurveys: 'Up to 20 Languages',
        surveyLogic: 'Full Conditional + Calculated Logic',
        branding: 'Full White-Label + Custom Domain',
        customDomain: true,
        customDomainExample: 'surveys.yournonprofit.org',
        embeddedSurveys: 'Website/Email Embed + iFrame + JS API',
        templates: 'All + Customizable',
        advancedQuestions: 'All SurveyJS Pro Widgets',
        fileUploadMedia: true,
        analyticsCharts: 'Trends, Word Clouds, Time Series',
        dataExport: 'CSV/XLS/SPSS + JSON, SQL, API',
        rShinyDashboard: true,
        rShinyHours: 100,
        integrations: 'Zapier, Sheets, Airtable, Salesforce, API',
        usersSeats: 5,
        collaborationTools: 'Full Roles + Access Control',
        surveyEmailSending: 10000,
        surveyAccessControls: 'Tokenized Pre-fill Links',
        support: true,
        supportDetails: 'Email support (3 business day response)',
        conciergeAccess: true,
        conciergeDetails: 'Available upon request – extra cost'
      },
      subscribers: 456,
      revenue: 58824,
      growthRate: 25.1,
      churnRate: 1.4,
      conversionRate: 42.8,
      isActive: true,
      badge: 'Enterprise',
      badgeColor: 'bg-purple-500',
      createdAt: '2024-01-01'
    }
  ]);

  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);

  // ✅ LOAD REAL BUSINESS DATA
  const loadBusinessData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Loading subscription business data...');
      
      // Mock realistic revenue data
      const mockRevenueData: RevenueData[] = [
        { month: 'Jan', basic: 35000, essential: 45000, pro: 38000, total: 118000, newSubscriptions: 234, churn: 45, upgrades: 67, downgrades: 12 },
        { month: 'Feb', basic: 38000, essential: 52000, pro: 43000, total: 133000, newSubscriptions: 278, churn: 38, upgrades: 89, downgrades: 15 },
        { month: 'Mar', basic: 42000, essential: 58000, pro: 48000, total: 148000, newSubscriptions: 312, churn: 42, upgrades: 94, downgrades: 18 },
        { month: 'Apr', basic: 45000, essential: 63000, pro: 52000, total: 160000, newSubscriptions: 345, churn: 39, upgrades: 112, downgrades: 14 },
        { month: 'May', basic: 48000, essential: 68000, pro: 56000, total: 172000, newSubscriptions: 389, churn: 35, upgrades: 128, downgrades: 16 },
        { month: 'Jun', basic: 51000, essential: 74000, pro: 61000, total: 186000, newSubscriptions: 423, churn: 41, upgrades: 145, downgrades: 19 }
      ];

      setRevenueData(mockRevenueData);

      // Calculate metrics from plans data
      const totalMRR = plans.reduce((sum, plan) => sum + plan.revenue, 0);
      const totalARR = totalMRR * 12;
      const avgChurn = plans.reduce((sum, plan) => sum + plan.churnRate, 0) / plans.length;
      const avgConversion = plans.reduce((sum, plan) => sum + plan.conversionRate, 0) / plans.length;
      const totalSubscribers = plans.reduce((sum, plan) => sum + plan.subscribers, 0);
      const arpu = totalSubscribers > 0 ? totalMRR / totalSubscribers : 0;

      setPlanMetrics({
        totalMRR,
        totalARR,
        churnRate: avgChurn,
        ltv: 2400,
        cac: 180,
        revenueGrowth: 15.2,
        conversionRate: avgConversion,
        averageRevenuePerUser: arpu
      });

      console.log('✅ Business data loaded successfully');
      
    } catch (err: any) {
      console.error('❌ Failed to load business data:', err);
      setError(err.message || 'Failed to load business data');
      showNotification(err.message || 'Failed to load business data', 'error');
    } finally {
      setLoading(false);
    }
  }, [plans]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  // ✅ NOTIFICATION HELPER
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    const colors = {
      success: '#10B981',
      error: '#EF4444',
      info: '#3B82F6'
    };
    
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 16px 20px;
      border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      font-size: 14px; max-width: 400px; font-weight: 500;
      transform: translateX(100%); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 4000);
  };

  // ✅ EXPORT FUNCTIONALITY
  const handleExport = (format: 'json' | 'csv') => {
    try {
      const data = {
        metrics: planMetrics,
        plans: plans,
        revenueData: revenueData,
        exportedAt: new Date().toISOString()
      };

      if (format === 'json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subscription-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const csvData = plans.map(plan => ({
          Plan: plan.name,
          'Monthly Price': plan.priceMonthly,
          'Annual Price': plan.priceAnnual,
          'Annual Monthly': plan.priceAnnualMonthly,
          Subscribers: plan.subscribers,
          Revenue: plan.revenue,
          'Growth Rate': plan.growthRate,
          'Churn Rate': plan.churnRate,
          'Conversion Rate': plan.conversionRate,
          'Responses Limit': plan.features.responsesPerMonth,
          'Users Limit': plan.features.usersSeats
        }));
        
        const csvContent = [
          Object.keys(csvData[0]).join(','),
          ...csvData.map(row => Object.values(row).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subscription-plans-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
      
      showNotification(`Data exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
      showNotification('Export failed. Please try again.', 'error');
    }
  };

  // ✅ LOADING STATE
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
          <div className="text-center mt-8">
            <div className="inline-flex items-center px-4 py-2 bg-white rounded-lg shadow-sm">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600 mr-3"></div>
              <span className="text-gray-700 font-medium">Loading subscription data...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ ERROR STATE
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <div className="max-w-md mx-auto px-6 py-16">
          <div className="bg-white shadow-xl rounded-xl p-8 text-center border border-red-200">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-400 mx-auto mb-6" />
            <h2 className="text-xl font-bold text-gray-900 mb-4">Subscription Data Error</h2>
            <p className="text-red-600 mb-6 bg-red-50 p-3 rounded-lg text-sm">{error}</p>
            <button
              onClick={loadBusinessData}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Retry Loading Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* ✅ HEADER WITH CONTROLS */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription Plans Management</h1>
              <p className="text-gray-600 text-lg">
                Complete subscription analytics, plan performance, and revenue insights
              </p>
              <div className="mt-4 flex items-center space-x-6 text-sm">
                <div className="flex items-center text-green-600">
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  <span className="font-medium">{plans.filter(p => p.isActive).length}</span> active plans
                </div>
                <div className="flex items-center text-blue-600">
                  <UsersIcon className="h-4 w-4 mr-2" />
                  <span className="font-medium">{plans.reduce((sum, p) => sum + p.subscribers, 0).toLocaleString()}</span> total subscribers
                </div>
                <div className="flex items-center text-purple-600">
                  <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                  <span className="font-medium">${planMetrics.totalMRR.toLocaleString()}</span> MRR
                </div>
              </div>
            </div>
            
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="12m">Last 12 months</option>
              </select>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleExport('json')}
                  className="inline-flex items-center px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                  Export JSON
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="inline-flex items-center px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
                  Export CSV
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ KEY BUSINESS METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Monthly Recurring Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${planMetrics.totalMRR.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600 font-medium">+{planMetrics.revenueGrowth}%</span>
                  <span className="text-sm text-gray-500 ml-2">vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-green-100">
                <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Annual Recurring Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${planMetrics.totalARR.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500">
                    ${Math.round(planMetrics.totalARR / 12).toLocaleString()} monthly average
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-purple-100">
                <ChartBarIcon className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Customer Lifetime Value</p>
                <p className="text-2xl font-bold text-gray-900">${planMetrics.ltv}</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500">
                    CAC: ${planMetrics.cac} • Ratio: {(planMetrics.ltv / planMetrics.cac).toFixed(1)}:1
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-blue-100">
                <UsersIcon className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Average Churn Rate</p>
                <p className="text-2xl font-bold text-gray-900">{planMetrics.churnRate.toFixed(1)}%</p>
                <div className="flex items-center mt-2">
                  <span className="text-sm text-gray-500">
                    Conversion: {planMetrics.conversionRate.toFixed(1)}% • ARPU: ${planMetrics.averageRevenuePerUser.toFixed(0)}
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-orange-100">
                <ChartPieIcon className="h-8 w-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* ✅ REVENUE TRENDS CHART */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Revenue Trends by Plan</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="basicGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="essentialGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="proGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  formatter={(value: any) => [`$${value.toLocaleString()}`, '']}
                  labelFormatter={(label) => `Month: ${label}`}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="pro" 
                  stackId="1" 
                  stroke="#8B5CF6" 
                  fill="url(#proGradient)"
                  name="Pro Plan"
                />
                <Area 
                  type="monotone" 
                  dataKey="essential" 
                  stackId="1" 
                  stroke="#3B82F6" 
                  fill="url(#essentialGradient)"
                  name="Essential Plan"
                />
                <Area 
                  type="monotone" 
                  dataKey="basic" 
                  stackId="1" 
                  stroke="#10B981" 
                  fill="url(#basicGradient)"
                  name="Basic Plan"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ✅ SUBSCRIPTION PLANS DISPLAY - CLIENT SPEC EXACT */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Subscription Plans Overview</h2>
                <p className="text-sm text-gray-600 mt-1">Pricing, features, and performance metrics for all plans</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  {plans.length} Active Plans
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  {plans.reduce((sum, p) => sum + p.subscribers, 0).toLocaleString()} Subscribers
                </span>
              </div>
            </div>
          </div>

          {/* ✅ PLANS CARDS GRID */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative bg-gradient-to-br ${
                    plan.name === 'Pro' 
                      ? 'from-purple-50 to-indigo-50 border-purple-200 ring-2 ring-purple-100' 
                      : plan.name === 'Essential'
                      ? 'from-blue-50 to-cyan-50 border-blue-200'
                      : 'from-green-50 to-emerald-50 border-green-200'
                  } border-2 rounded-xl p-6 hover:shadow-lg transition-all duration-300`}
                >
                  {/* ✅ PLAN HEADER */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      plan.name === 'Pro'
                        ? 'bg-purple-100 text-purple-800'
                        : plan.name === 'Essential'
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {plan.name === 'Pro' && <StarIcon className="h-3 w-3 mr-1" />}
                      {plan.name}
                    </div>
                    
                    {plan.isActive && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Active
                      </span>
                    )}
                  </div>

                  {/* ✅ PRICING DISPLAY - CLIENT SPEC EXACT */}
                  <div className="mb-6">
                    <div className="flex items-baseline mb-3">
                      <span className={`text-3xl font-bold ${
                        plan.name === 'Pro' ? 'text-purple-700' :
                        plan.name === 'Essential' ? 'text-blue-700' : 'text-green-700'
                      }`}>
                        ${plan.priceMonthly}
                      </span>
                      <span className="text-gray-600 ml-1">/month</span>
                    </div>
                    
                    <div className="bg-white/60 rounded-lg p-3 border border-gray-200 mb-3">
                      <div className="text-sm text-gray-600">
                        <strong>Annual:</strong> ${plan.priceAnnualMonthly}/mo = ${plan.priceAnnual}/year
                      </div>
                      <div className="text-xs text-green-600 mt-1">
                        Save ${(plan.priceMonthly * 12) - plan.priceAnnual} annually
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600">{plan.description}</p>
                  </div>

                  {/* ✅ KEY FEATURES - CLIENT SPEC EXACT */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                      <CheckIcon className="h-4 w-4 mr-2 text-green-500" />
                      Key Features
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Responses/month:</span>
                        <span className="font-medium">{plan.features.responsesPerMonth.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Questions/survey:</span>
                        <span className="font-medium">{plan.features.questionsPerSurvey}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Team members:</span>
                        <span className="font-medium">{plan.features.usersSeats} user{plan.features.usersSeats > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Languages:</span>
                        <span className="font-medium">{plan.features.multilingualSurveys}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Templates:</span>
                        <span className="font-medium">{plan.features.templates}</span>
                      </div>
                    </div>
                  </div>

                  {/* ✅ PLAN METRICS */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">{plan.subscribers.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">Subscribers</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          ${(plan.revenue || 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">Revenue</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold flex items-center justify-center ${
                          (plan.growthRate || 0) > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {(plan.growthRate || 0) > 0 ? (
                            <ArrowUpIcon className="h-4 w-4 mr-1" />
                          ) : (
                            <ArrowDownIcon className="h-4 w-4 mr-1" />
                          )}
                          {Math.abs(plan.growthRate || 0)}%
                        </div>
                        <div className="text-xs text-gray-500">Growth</div>
                      </div>
                    </div>
                  </div>

                  {/* ✅ POPULAR BADGE */}
                  {plan.isPopular && (
                    <div className="absolute -top-3 -right-3">
                      <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg">
                        Most Popular
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* ✅ DETAILED FEATURE COMPARISON TABLE - CLIENT SPEC EXACT */}
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200 bg-gray-50">
                    <th className="text-left py-4 px-4 font-semibold text-gray-900 w-1/4">Feature</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Basic</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Essential</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-900">Pro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="bg-blue-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Price (Annual)</td>
                    <td className="text-center py-3 px-4 font-medium">$12/mo = $144/year</td>
                    <td className="text-center py-3 px-4 font-medium">$40/mo = $480/year</td>
                    <td className="text-center py-3 px-4 font-medium">$99/mo = $1,188/year</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Price (Monthly)</td>
                    <td className="text-center py-3 px-4">$17/month</td>
                    <td className="text-center py-3 px-4">$57/month</td>
                    <td className="text-center py-3 px-4">$129/month</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Surveys per Month</td>
                    <td className="text-center py-3 px-4">Unlimited</td>
                    <td className="text-center py-3 px-4">Unlimited</td>
                    <td className="text-center py-3 px-4">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Responses per Month</td>
                    <td className="text-center py-3 px-4">2,000</td>
                    <td className="text-center py-3 px-4">5,000</td>
                    <td className="text-center py-3 px-4">10,000</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Questions per Survey</td>
                    <td className="text-center py-3 px-4">Up to 30</td>
                    <td className="text-center py-3 px-4">Up to 100</td>
                    <td className="text-center py-3 px-4">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Multilingual Surveys</td>
                    <td className="text-center py-3 px-4">2 Languages</td>
                    <td className="text-center py-3 px-4">Up to 10 Languages</td>
                    <td className="text-center py-3 px-4">Up to 20 Languages</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Survey Logic</td>
                    <td className="text-center py-3 px-4">Basic Logic</td>
                    <td className="text-center py-3 px-4">Advanced Logic</td>
                    <td className="text-center py-3 px-4">Full Conditional + Calculated Logic</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Branding (Logo)</td>
                    <td className="text-center py-3 px-4">Add Logo</td>
                    <td className="text-center py-3 px-4">Add Logo + Remove Footer</td>
                    <td className="text-center py-3 px-4">Full White-Label + Custom Domain</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Custom Domain</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">
                      <div className="flex flex-col items-center">
                        <CheckIcon className="h-5 w-5 text-green-500 mb-1" />
                        <span className="text-xs text-gray-500">(e.g., surveys.yournonprofit.org)</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Embedded Surveys</td>
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center">
                        <CheckIcon className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-sm">Website/Email Embed</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center">
                        <CheckIcon className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-sm">+ iFrame</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="flex items-center justify-center">
                        <CheckIcon className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-sm">+ JS API</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Templates</td>
                    <td className="text-center py-3 px-4">10 Prebuilt</td>
                    <td className="text-center py-3 px-4">30+ Sector Templates</td>
                    <td className="text-center py-3 px-4">All + Customizable</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Advanced Questions</td>
                    <td className="text-center py-3 px-4">Standard Types</td>
                    <td className="text-center py-3 px-4">Advanced Widgets</td>
                    <td className="text-center py-3 px-4">All SurveyJS Pro Widgets</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">File Upload / Media Questions</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><CheckIcon className="h-5 w-5 text-green-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><CheckIcon className="h-5 w-5 text-green-500 mx-auto" /></td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Analytics & Charts</td>
                    <td className="text-center py-3 px-4">Basic Charts</td>
                    <td className="text-center py-3 px-4">Cross-tabs + Comparisons</td>
                    <td className="text-center py-3 px-4">Trends, Word Clouds, Time Series</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Data Export</td>
                    <td className="text-center py-3 px-4">CSV/XLS</td>
                    <td className="text-center py-3 px-4">+ SPSS</td>
                    <td className="text-center py-3 px-4">+ JSON, SQL, API</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">R Shiny Dashboard Access</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">
                      <div className="flex flex-col items-center">
                        <CheckIcon className="h-5 w-5 text-green-500 mb-1" />
                        <span className="text-xs text-gray-500">100 active hours/month</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Integrations</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">Zapier, Sheets</td>
                    <td className="text-center py-3 px-4">Zapier, Sheets, Airtable, Salesforce, API</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Users/Seats</td>
                    <td className="text-center py-3 px-4">1 User</td>
                    <td className="text-center py-3 px-4">3 Users</td>
                    <td className="text-center py-3 px-4">5 Users</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Collaboration Tools</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">Shared Editing</td>
                    <td className="text-center py-3 px-4">Full Roles + Access Control</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Survey Email Sending</td>
                    <td className="text-center py-3 px-4">1,000/month</td>
                    <td className="text-center py-3 px-4">5,000/month</td>
                    <td className="text-center py-3 px-4">10,000/month</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">Survey Access Controls</td>
                    <td className="text-center py-3 px-4">Password-Protect</td>
                    <td className="text-center py-3 px-4">Invite-only Access</td>
                    <td className="text-center py-3 px-4">Tokenized Pre-fill Links</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-gray-900">Support</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">
                      <div className="flex flex-col items-center">
                        <CheckIcon className="h-5 w-5 text-green-500 mb-1" />
                        <span className="text-xs text-gray-500">Email support (3 business day response)</span>
                      </div>
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">"Need Help" Concierge Access</td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4"><XMarkIcon className="h-5 w-5 text-red-500 mx-auto" /></td>
                    <td className="text-center py-3 px-4">
                      <div className="flex flex-col items-center">
                        <CheckIcon className="h-5 w-5 text-green-500 mb-1" />
                        <span className="text-xs text-gray-500">Available upon request – extra cost</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ✅ PLANS PERFORMANCE TABLE */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Plan Performance Metrics</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pricing</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscribers</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Growth</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Churn</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conversion</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {plans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                          plan.name === 'Pro' ? 'bg-purple-100 text-purple-600' :
                          plan.name === 'Essential' ? 'bg-blue-100 text-blue-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          <span className="text-sm font-medium">{plan.name.charAt(0)}</span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{plan.name}</div>
                          <div className="text-sm text-gray-500">{plan.billingCycle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>${plan.priceMonthly}/mo</div>
                        <div className="text-xs text-gray-500">${plan.priceAnnualMonthly}/mo annual</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{plan.subscribers.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">${plan.revenue.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm flex items-center ${
                        plan.growthRate > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {plan.growthRate > 0 ? (
                          <ArrowUpIcon className="h-4 w-4 mr-1" />
                        ) : (
                          <ArrowDownIcon className="h-4 w-4 mr-1" />
                        )}
                        {Math.abs(plan.growthRate)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{plan.churnRate}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{plan.conversionRate}%</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        plan.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {plan.isActive ? (
                          <>
                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                            Active
                          </>
                        ) : (
                          <>
                            <ClockIcon className="h-3 w-3 mr-1" />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlansManagement;
