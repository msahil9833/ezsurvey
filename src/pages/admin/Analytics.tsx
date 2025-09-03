// src/pages/admin/Analytics.tsx - PRODUCTION READY WITH EMPTY STATES
import {
  ArrowPathIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  LightBulbIcon,
  PlusIcon,
  RocketLaunchIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import analyticsAPI, { DeviceAnalytics, GlobalStats, MonthlyTrend, QuickInsight, SurveyTypeData, TopSurvey } from '../../api/analyticsAPI';
import { useAuth } from '../../context/AuthContext';

const Analytics: React.FC = () => {
  const { user, organization } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);

  // ✅ Pure backend state - NO DEFAULT VALUES
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [surveyTypes, setSurveyTypes] = useState<SurveyTypeData[]>([]);
  const [deviceData, setDeviceData] = useState<DeviceAnalytics[]>([]);
  const [topSurveys, setTopSurveys] = useState<TopSurvey[]>([]);
  const [quickInsights, setQuickInsights] = useState<QuickInsight[]>([]);

  // ✅ Pure backend data loading
  const loadAnalyticsData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      console.log('🔧 Loading analytics - PURE BACKEND CALLS ONLY');

      const [
        globalStatsResponse,
        monthlyTrendsResponse,
        surveyTypesResponse,
        deviceAnalyticsResponse,
        topSurveysResponse,
        quickInsightsResponse
      ] = await Promise.all([
        analyticsAPI.getGlobalStats(),
        analyticsAPI.getMonthlyTrends(6),
        analyticsAPI.getSurveyTypes(),
        analyticsAPI.getDeviceAnalytics(),
        analyticsAPI.getTopSurveys(5),
        analyticsAPI.getQuickInsights()
      ]);

      setGlobalStats(globalStatsResponse.data);
      setMonthlyTrends(monthlyTrendsResponse.data);
      setSurveyTypes(surveyTypesResponse.data);
      setDeviceData(deviceAnalyticsResponse.data);
      setTopSurveys(topSurveysResponse.data);
      setQuickInsights(quickInsightsResponse.data);

      console.log('✅ ALL BACKEND DATA LOADED SUCCESSFULLY!');
      showNotification('Analytics refreshed successfully! 📊', 'success');

    } catch (err: any) {
      console.error('❌ BACKEND ANALYTICS ERROR:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Backend API failed';
      setError(`Backend Error: ${errorMessage}`);
      showNotification(`Analytics failed: ${errorMessage}`, 'error');
      
      // Clear all data on error
      setGlobalStats(null);
      setMonthlyTrends([]);
      setSurveyTypes([]);
      setDeviceData([]);
      setTopSurveys([]);
      setQuickInsights([]);
      
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [timeRange]);

  // ✅ Check if user is new (no data)
  const isNewUser = globalStats && globalStats.totalSurveys === 0 && globalStats.totalResponses === 0;
  const hasMinimalData = globalStats && globalStats.totalSurveys > 0 && globalStats.totalResponses < 10;
  const hasGoodData = globalStats && globalStats.totalSurveys >= 3 && globalStats.totalResponses >= 10;

  // ✅ Notification helper
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    const colors = {
      success: '#10B981',
      error: '#EF4444',
      info: '#3B82F6'
    };
    
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 12px 16px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 400px;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 5000);
  };

  // ✅ Action handlers
  const handleCreateFirstSurvey = () => {
    navigate('/admin/surveys/new');
  };

  const handleBrowseTemplates = () => {
    navigate('/admin/templates');
  };

  const handleViewSurveys = () => {
    navigate('/admin/surveys');
  };

  // ✅ Empty State Components
  const EmptyStateChart = ({ title, description, icon: Icon, actionText, onAction }: {
    title: string;
    description: string;
    icon: React.ComponentType<any>;
    actionText?: string;
    onAction?: () => void;
  }) => (
    <div className="h-80 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border-2 border-dashed border-gray-300">
      <div className="text-center max-w-sm">
        <div className="mx-auto w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        {actionText && onAction && (
          <button
            onClick={onAction}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            {actionText}
          </button>
        )}
      </div>
    </div>
  );

  // ✅ Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="mb-8 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 mr-4">
                  <ChartBarIcon className="h-8 w-8 text-white" />
                </div>
                Analytics
              </h1>
              <p className="text-gray-600 mt-2">Loading your organization's insights...</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
            <p className="mt-2 text-sm text-gray-500">Analyzing your survey data</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
        <div className="mb-8 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <div className="p-3 rounded-lg bg-gradient-to-r from-red-500 to-red-600 mr-4">
                  <ExclamationTriangleIcon className="h-8 w-8 text-white" />
                </div>
                Analytics - Error
              </h1>
              <p className="text-red-600 mt-2">Unable to load analytics data</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center m-6">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-700 text-lg font-medium mb-2">Analytics Unavailable</p>
          <p className="text-red-600 mb-6 font-mono text-sm bg-red-100 p-3 rounded max-w-2xl mx-auto">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={() => loadAnalyticsData()}
              className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors mr-3"
            >
              Retry Loading
            </button>
            <button 
              onClick={handleCreateFirstSurvey}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Create Your First Survey
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ NEW USER ONBOARDING STATE
  if (isNewUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="mb-8 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 mr-4">
                  <RocketLaunchIcon className="h-8 w-8 text-white" />
                </div>
                Welcome to Analytics! 🚀
              </h1>
              <p className="text-gray-600 mt-2">Start your survey journey to see powerful insights here</p>
            </div>
            <button 
              onClick={() => loadAnalyticsData(true)}
              disabled={refreshing}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <ArrowPathIcon className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Checking...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* ✅ NEW USER ONBOARDING */}
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
            <div className="text-center">
              <div className="mx-auto w-20 h-20 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                <ChartBarIcon className="w-10 h-10 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Analytics Dashboard Awaits!</h2>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Once you create surveys and collect responses, you'll see powerful insights, trends, and analytics right here.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <PlusIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Create From Scratch</h3>
                  <p className="text-sm text-gray-600 mb-4">Build a custom survey tailored to your needs</p>
                  <button
                    onClick={handleCreateFirstSurvey}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Create Survey
                  </button>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-lg border border-purple-200">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                    <DocumentTextIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Use Templates</h3>
                  <p className="text-sm text-gray-600 mb-4">Start with professionally designed survey templates</p>
                  <button
                    onClick={handleBrowseTemplates}
                    className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                  >
                    Browse Templates
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">🎯 What You'll See Here:</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center">
                    <ChartBarIcon className="w-4 h-4 text-indigo-600 mr-2 flex-shrink-0" />
                    <span className="text-gray-700">Response trends & growth</span>
                  </div>
                  <div className="flex items-center">
                    <UsersIcon className="w-4 h-4 text-green-600 mr-2 flex-shrink-0" />
                    <span className="text-gray-700">User engagement metrics</span>
                  </div>
                  <div className="flex items-center">
                    <GlobeAltIcon className="w-4 h-4 text-purple-600 mr-2 flex-shrink-0" />
                    <span className="text-gray-700">Device & completion analytics</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ SUCCESS STATE - SHOW ANALYTICS WITH PROPER EMPTY STATES
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 p-6">
      {/* ✅ Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <div className="p-3 rounded-lg bg-gradient-to-r from-green-500 to-green-600 mr-4">
                <ChartBarIcon className="h-8 w-8 text-white" />
              </div>
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 mt-2 flex items-center">
              {organization?.name} • 
              {hasGoodData ? (
                <span className="ml-2 text-green-600 font-medium">📊 Rich insights available</span>
              ) : hasMinimalData ? (
                <span className="ml-2 text-yellow-600 font-medium">🌱 Building data...</span>
              ) : (
                <span className="ml-2 text-blue-600 font-medium">🚀 Getting started</span>
              )}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <button 
              onClick={() => loadAnalyticsData(true)}
              disabled={refreshing}
              className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <ArrowPathIcon className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Clean Analytics Cards - EXACT TEAM STYLE MATCH */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center">
      <div className="p-3 rounded-lg bg-indigo-100">
        <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">Total Surveys</p>
        <p className="text-2xl font-bold text-gray-900">{globalStats?.totalSurveys || 0}</p>
      </div>
    </div>
  </div>

  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center">
      <div className="p-3 rounded-lg bg-green-100">
        <ChartBarIcon className="h-6 w-6 text-green-600" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">Total Responses</p>
        <p className="text-2xl font-bold text-gray-900">{globalStats?.totalResponses?.toLocaleString() || 0}</p>
      </div>
    </div>
  </div>

  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center">
      <div className="p-3 rounded-lg bg-green-100">
        <CheckCircleIcon className="h-6 w-6 text-green-600" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">Completion Rate</p>
        <p className="text-2xl font-bold text-gray-900">{globalStats?.averageCompletionRate || 0}%</p>
      </div>
    </div>
  </div>

  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex items-center">
      <div className="p-3 rounded-lg bg-purple-100">
        <UsersIcon className="h-6 w-6 text-purple-600" />
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">Active Users</p>
        <p className="text-2xl font-bold text-gray-900">{globalStats?.activeUsers || 0}</p>
      </div>
    </div>
  </div>
</div>


      {/* ✅ Charts Grid with Smart Empty States */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Trends */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            Monthly Trends
            {monthlyTrends.length > 0 && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                Live Data
              </span>
            )}
          </h3>
          {monthlyTrends.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends}>
                  <defs>
                    <linearGradient id="surveyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="responseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} />
                  <Legend />
                  <Area type="monotone" dataKey="surveys" stroke="#3B82F6" fillOpacity={1} fill="url(#surveyGradient)" name="Surveys" />
                  <Area type="monotone" dataKey="responses" stroke="#10B981" fillOpacity={1} fill="url(#responseGradient)" name="Responses" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyStateChart
              title="Trend Analysis Coming Soon"
              description="Create surveys and collect responses to see monthly growth trends"
              icon={ChartBarIcon}
              actionText="Create Survey"
              onAction={handleCreateFirstSurvey}
            />
          )}
        </div>

        {/* Survey Types */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            Survey Types Distribution
            {surveyTypes.length > 0 && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                Live Data
              </span>
            )}
          </h3>
          {surveyTypes.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={surveyTypes}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {surveyTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyStateChart
              title="Survey Categories"
              description="Your survey type distribution will appear here as you create different types of surveys"
              icon={DocumentTextIcon}
              actionText="Browse Templates"
              onAction={handleBrowseTemplates}
            />
          )}
        </div>

        {/* Device Analytics */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            Device Analytics
            {deviceData.length > 0 && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                Live Data
              </span>
            )}
          </h3>
          {deviceData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deviceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="device" stroke="#6b7280" fontSize={12} />
                  <YAxis stroke="#6b7280" fontSize={12} />
                  <Tooltip contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} />
                  <Bar dataKey="responses" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyStateChart
              title="Device Insights"
              description="See which devices your respondents use most - mobile, desktop, or tablet"
              icon={GlobeAltIcon}
              actionText="Share Survey"
              onAction={handleViewSurveys}
            />
          )}
        </div>

        {/* Top Surveys */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            Top Performing Surveys
            {topSurveys.length > 0 && (
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                Live Data
              </span>
            )}
          </h3>
          {topSurveys.length > 0 ? (
            <div className="space-y-4">
              {topSurveys.map((survey, index) => (
                <div key={survey.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-indigo-600 font-medium text-sm">#{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 truncate max-w-xs" title={survey.title}>{survey.title}</p>
                      <p className="text-sm text-gray-600">{survey.responses} responses</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${survey.completionRate}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{survey.completionRate}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyStateChart
              title="Top Performers"
              description="Your best-performing surveys will be ranked here by response count and completion rate"
              icon={RocketLaunchIcon}
              actionText="View All Surveys"
              onAction={handleViewSurveys}
            />
          )}
        </div>
      </div>

      {/* ✅ Quick Insights with Smart Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <LightBulbIcon className="h-5 w-5 mr-2 text-yellow-500" />
          Smart Insights
          {quickInsights.length > 0 && (
            <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
              AI-Generated
            </span>
          )}
        </h3>
        
        {quickInsights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickInsights.map((insight, index) => {
              const bgColor = {
                success: 'bg-green-50 border-green-200',
                warning: 'bg-yellow-50 border-yellow-200',
                info: 'bg-blue-50 border-blue-200',
                danger: 'bg-red-50 border-red-200'
              }[insight.type];

              const textColor = {
                success: 'text-green-800',
                warning: 'text-yellow-800',
                info: 'text-blue-800',
                danger: 'text-red-800'
              }[insight.type];

              const descColor = {
                success: 'text-green-700',
                warning: 'text-yellow-700',
                info: 'text-blue-700',
                danger: 'text-red-700'
              }[insight.type];

              return (
                <div key={index} className={`p-4 border rounded-lg ${bgColor}`}>
                  <p className={`text-sm font-medium ${textColor}`}>{insight.title}</p>
                  <p className={`text-xs mt-1 ${descColor}`}>{insight.description}</p>
                  {insight.metric && (
                    <p className={`text-lg font-bold mt-2 ${textColor}`}>{insight.metric}</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-8 text-center border border-blue-200">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <LightBulbIcon className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">AI Insights Coming Soon</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Once you have survey data, our AI will provide personalized insights to improve your response rates and survey performance.
            </p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={handleCreateFirstSurvey}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Create Survey
              </button>
              <button
                onClick={handleBrowseTemplates}
                className="bg-white border border-blue-300 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
              >
                Browse Templates
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ✅ Get Started Section for users with minimal data */}
      {hasMinimalData && (
        <div className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <RocketLaunchIcon className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">🚀 Boost Your Analytics</h3>
              <p className="text-gray-600 mb-4">
                You're off to a great start! To get richer insights, try creating more surveys or sharing existing ones to increase responses.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={handleBrowseTemplates}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                >
                  Browse Templates
                </button>
                <button
                  onClick={handleViewSurveys}
                  className="bg-white border border-indigo-300 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-medium"
                >
                  Share Existing Surveys
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
