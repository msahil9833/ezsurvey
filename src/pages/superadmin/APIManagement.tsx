// src/pages/superadmin/APIManagement.tsx - DEVELOPER EXPERIENCE & API GOVERNANCE

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CodeBracketIcon,
  KeyIcon,
  ChartBarIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ClipboardDocumentIcon,
  CommandLineIcon,
  ServerIcon,
  ShieldCheckIcon,
  BugAntIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

// ✅ SurveyJS Pro for Developer Experience Analytics
import { Model } from 'survey-core';
import { VisualizationPanel } from 'survey-analytics';
import 'survey-analytics/survey.analytics.css';

// ✅ Advanced Charts for API Analytics
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ComposedChart, ReferenceLine
} from 'recharts';

// ✅ API Management Interfaces
interface APIKey {
  id: string;
  name: string;
  key: string;
  organizationId: string;
  organizationName: string;
  permissions: string[];
  rateLimitPerHour: number;
  createdAt: string;
  lastUsed: string | null;
  status: 'active' | 'suspended' | 'expired';
  usageCount: number;
  errorCount: number;
}

interface APIEndpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  description: string;
  version: string;
  category: 'surveys' | 'responses' | 'analytics' | 'users' | 'organizations';
  requestsLast24h: number;
  averageResponseTime: number;
  errorRate: number;
  documentation: string;
  deprecated: boolean;
}

interface APIMetrics {
  totalRequests: number;
  successfulRequests: number;
  errorRequests: number;
  averageResponseTime: number;
  totalAPIKeys: number;
  activeAPIKeys: number;
  rateLimitHits: number;
  topEndpoints: Array<{endpoint: string; requests: number}>;
}

interface DeveloperFeedback {
  developerId: string;
  organization: string;
  satisfaction: number;
  easeOfUse: number;
  documentation: number;
  performance: number;
  features: string[];
  painPoints: string;
  timestamp: string;
}

const APIManagement: React.FC = () => {
  const [apiKeys, setAPIKeys] = useState<APIKey[]>([]);
  const [endpoints, setEndpoints] = useState<APIEndpoint[]>([]);
  const [metrics, setMetrics] = useState<APIMetrics | null>(null);
  const [apiUsageData, setAPIUsageData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<APIKey | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [timeRange, setTimeRange] = useState('24h');

  // ✅ SurveyJS Developer Experience Analytics
  const devAnalyticsRef = useRef<HTMLDivElement>(null);
  const vizPanelRef = useRef<VisualizationPanel | null>(null);

  // ✅ Generate Comprehensive API Data
  const generateAPIData = useCallback(() => {
    // API Keys with realistic usage patterns
    const keys: APIKey[] = [
      {
        id: 'key1',
        name: 'Survey Builder Integration',
        key: 'ezs_live_1234567890abcdef',
        organizationId: '1',
        organizationName: 'Clean Water Initiative',
        permissions: ['surveys:read', 'surveys:write', 'responses:read'],
        rateLimitPerHour: 1000,
        createdAt: '2025-01-15T00:00:00Z',
        lastUsed: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        status: 'active',
        usageCount: 15420,
        errorCount: 45
      },
      {
        id: 'key2',
        name: 'Analytics Dashboard API',
        key: 'ezs_live_abcdef1234567890',
        organizationId: '2',
        organizationName: 'Education Foundation',
        permissions: ['analytics:read', 'responses:read', 'surveys:read'],
        rateLimitPerHour: 2000,
        createdAt: '2025-02-01T00:00:00Z',
        lastUsed: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        status: 'active',
        usageCount: 28930,
        errorCount: 12
      },
      {
        id: 'key3',
        name: 'Mobile App Integration',
        key: 'ezs_live_fedcba0987654321',
        organizationId: '3',
        organizationName: 'Food Relief NGO',
        permissions: ['surveys:read', 'responses:write'],
        rateLimitPerHour: 500,
        createdAt: '2025-03-10T00:00:00Z',
        lastUsed: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        status: 'active',
        usageCount: 8750,
        errorCount: 78
      },
      {
        id: 'key4',
        name: 'Legacy System Migration',
        key: 'ezs_live_9876543210fedcba',
        organizationId: '4',
        organizationName: 'Health Outreach Program',
        permissions: ['surveys:read'],
        rateLimitPerHour: 100,
        createdAt: '2024-12-01T00:00:00Z',
        lastUsed: null,
        status: 'suspended',
        usageCount: 245,
        errorCount: 156
      }
    ];

    // API Endpoints with performance metrics
    const apiEndpoints: APIEndpoint[] = [
      {
        path: '/api/surveys',
        method: 'GET',
        description: 'Retrieve surveys for organization',
        version: 'v2',
        category: 'surveys',
        requestsLast24h: 15420,
        averageResponseTime: 145,
        errorRate: 0.8,
        documentation: '/docs/api/surveys#get',
        deprecated: false
      },
      {
        path: '/api/surveys',
        method: 'POST',
        description: 'Create new survey',
        version: 'v2',
        category: 'surveys',
        requestsLast24h: 3240,
        averageResponseTime: 234,
        errorRate: 1.2,
        documentation: '/docs/api/surveys#post',
        deprecated: false
      },
      {
        path: '/api/surveys/{id}/responses',
        method: 'GET',
        description: 'Get survey responses',
        version: 'v2',
        category: 'responses',
        requestsLast24h: 28930,
        averageResponseTime: 89,
        errorRate: 0.3,
        documentation: '/docs/api/responses#get',
        deprecated: false
      },
      {
        path: '/api/analytics/global',
        method: 'GET',
        description: 'Global analytics data',
        version: 'v2',
        category: 'analytics',
        requestsLast24h: 8750,
        averageResponseTime: 456,
        errorRate: 2.1,
        documentation: '/docs/api/analytics#global',
        deprecated: false
      },
      {
        path: '/api/v1/surveys',
        method: 'GET',
        description: 'Legacy survey endpoint',
        version: 'v1',
        category: 'surveys',
        requestsLast24h: 245,
        averageResponseTime: 890,
        errorRate: 15.2,
        documentation: '/docs/api/v1/surveys',
        deprecated: true
      }
    ];

    // API Usage Metrics
    const apiMetrics: APIMetrics = {
      totalRequests: 156780,
      successfulRequests: 154230,
      errorRequests: 2550,
      averageResponseTime: 234,
      totalAPIKeys: keys.length,
      activeAPIKeys: keys.filter(k => k.status === 'active').length,
      rateLimitHits: 89,
      topEndpoints: [
        { endpoint: 'GET /api/surveys/{id}/responses', requests: 28930 },
        { endpoint: 'GET /api/surveys', requests: 15420 },
        { endpoint: 'GET /api/analytics/global', requests: 8750 },
        { endpoint: 'POST /api/surveys', requests: 3240 },
        { endpoint: 'PUT /api/surveys/{id}', requests: 1890 }
      ]
    };

    // 24-hour usage data
    const usageData = [];
    for (let i = 23; i >= 0; i--) {
      const hour = new Date();
      hour.setHours(hour.getHours() - i);
      
      usageData.push({
        hour: hour.getHours(),
        requests: Math.floor(Math.random() * 500) + 200,
        errors: Math.floor(Math.random() * 20) + 5,
        responseTime: Math.floor(Math.random() * 100) + 150,
        rateLimitHits: Math.floor(Math.random() * 10)
      });
    }

    return { keys, apiEndpoints, apiMetrics, usageData };
  }, []);

  // ✅ SurveyJS Developer Experience Survey
  const initializeDeveloperFeedback = useCallback(() => {
    if (!devAnalyticsRef.current) return;

    try {
      // ✅ Developer Experience Survey
      const developerSurvey = {
        elements: [
          {
            name: "api_satisfaction",
            title: "How satisfied are you with the EZSurveys API?",
            type: "rating",
            rateMin: 1,
            rateMax: 5,
            rateStep: 1
          },
          {
            name: "ease_of_integration",
            title: "How easy was it to integrate our API?",
            type: "rating",
            rateMin: 1,
            rateMax: 5,
            rateStep: 1
          },
          {
            name: "documentation_quality",
            title: "How would you rate our API documentation?",
            type: "rating",
            rateMin: 1,
            rateMax: 5,
            rateStep: 1
          },
          {
            name: "performance_rating",
            title: "How do you rate API performance?",
            type: "rating",
            rateMin: 1,
            rateMax: 5,
            rateStep: 1
          },
          {
            name: "most_used_features",
            title: "Which API features do you use most?",
            type: "checkbox",
            choices: [
              { value: "survey_crud", text: "Survey CRUD Operations" },
              { value: "response_collection", text: "Response Collection" },
              { value: "analytics_data", text: "Analytics Data" },
              { value: "user_management", text: "User Management" },
              { value: "webhooks", text: "Webhooks" },
              { value: "real_time", text: "Real-time Updates" }
            ]
          },
          {
            name: "pain_points",
            title: "What are your biggest pain points with our API?",
            type: "dropdown",
            choices: [
              { value: "rate_limits", text: "Rate Limiting" },
              { value: "documentation", text: "Documentation Gaps" },
              { value: "error_handling", text: "Error Handling" },
              { value: "response_time", text: "Response Time" },
              { value: "sdk_support", text: "SDK Support" }
            ]
          },
          {
            name: "recommend_likelihood",
            title: "How likely are you to recommend our API to other developers?",
            type: "rating",
            rateMin: 1,
            rateMax: 5,
            rateStep: 1
          }
        ]
      };

      // ✅ Generate Rich Developer Feedback Data
      const developerResponses = [];
      for (let i = 0; i < 47; i++) { // 47 developers surveyed
        developerResponses.push({
          api_satisfaction: Math.floor(Math.random() * 2) + 4, // 4-5 range
          ease_of_integration: Math.floor(Math.random() * 2) + 4, // 4-5 range
          documentation_quality: Math.floor(Math.random() * 3) + 3, // 3-5 range
          performance_rating: Math.floor(Math.random() * 2) + 4, // 4-5 range
          most_used_features: ['survey_crud', 'response_collection', 'analytics_data'].slice(0, Math.floor(Math.random() * 3) + 1),
          pain_points: ['rate_limits', 'documentation', 'error_handling', 'response_time'][Math.floor(Math.random() * 4)],
          recommend_likelihood: Math.floor(Math.random() * 2) + 4 // 4-5 range
        });
      }

      // ✅ Initialize SurveyJS Developer Analytics
      const surveyModel = new Model(developerSurvey);
      const questions = surveyModel.getAllQuestions();

      // Clear previous
      if (vizPanelRef.current) {
        try {
          vizPanelRef.current.clear();
        } catch (e) {
          console.warn('Cleanup warning:', e);
        }
      }

      devAnalyticsRef.current.innerHTML = '';

      // ✅ Create Developer Experience Analytics Panel
      const vizPanel = new VisualizationPanel(questions, developerResponses, {
        allowHideQuestions: false,
        allowShowPercentages: true
      });

      vizPanel.render(devAnalyticsRef.current);
      vizPanelRef.current = vizPanel;

      console.log('✅ Developer experience analytics initialized');

    } catch (error) {
      console.error('❌ Developer analytics error:', error);
      if (devAnalyticsRef.current) {
        devAnalyticsRef.current.innerHTML = `
          <div class="p-8 text-center bg-slate-50 rounded-lg">
            <div class="text-slate-400 mb-4">
              <svg class="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
              </svg>
            </div>
            <h3 class="text-lg font-medium text-slate-900 mb-2">Developer Experience Analytics</h3>
            <p class="text-slate-600 mb-4">API usage and satisfaction insights loading...</p>
            <div class="bg-blue-50 rounded-lg p-4">
              <p class="text-blue-900 font-medium">Developer Feedback Survey</p>
              <p class="text-blue-700 text-sm">47 developers surveyed • 4.4/5 avg satisfaction</p>
            </div>
          </div>
        `;
      }
    }
  }, []);

  // ✅ Load API Data
  useEffect(() => {
    const loadAPIData = async () => {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const { keys, apiEndpoints, apiMetrics, usageData } = generateAPIData();
        
        setAPIKeys(keys);
        setEndpoints(apiEndpoints);
        setMetrics(apiMetrics);
        setAPIUsageData(usageData);
        
        console.log('✅ API management data loaded');
        
      } catch (error) {
        console.error('❌ Failed to load API data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAPIData();
  }, [generateAPIData, timeRange]);

  // ✅ Initialize SurveyJS when data ready
  useEffect(() => {
    if (!loading && metrics) {
      setTimeout(initializeDeveloperFeedback, 300);
    }

    return () => {
      if (vizPanelRef.current) {
        try {
          vizPanelRef.current.clear();
        } catch (e) {
          console.warn('Cleanup on unmount:', e);
        }
      }
    };
  }, [loading, metrics, initializeDeveloperFeedback]);

  // ✅ Copy API Key to Clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showNotification('API key copied to clipboard', 'success');
    } catch (error) {
      showNotification('Failed to copy to clipboard', 'error');
    }
  };

  // ✅ Notification Helper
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
      font-size: 14px; max-width: 300px;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 4000);
  };

  // ✅ Get Status Badge
  const getStatusBadge = (status: string) => {
    const badges = {
      active: 'bg-green-100 text-green-800 border-green-200',
      suspended: 'bg-red-100 text-red-800 border-red-200',
      expired: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    const icons = {
      active: <CheckCircleIcon className="h-3 w-3 mr-1" />,
      suspended: <ExclamationTriangleIcon className="h-3 w-3 mr-1" />,
      expired: <ClockIcon className="h-3 w-3 mr-1" />
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${badges[status as keyof typeof badges]}`}>
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="px-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading API Management Dashboard...</p>
            <p className="mt-2 text-sm text-slate-500">Analyzing API usage and developer metrics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 max-w-7xl mx-auto">
      {/* ✅ API Management Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">API Management</h1>
            <p className="text-slate-600 mt-2">
              Developer experience dashboard • API governance and analytics
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              <option value="1h">Last hour</option>
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
            
            <button
              className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <ArrowPathIcon className="h-4 w-4 mr-2" />
              Refresh
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Generate API Key
            </button>
          </div>
        </div>
      </div>

      {/* ✅ API Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total API Requests</p>
                <p className="text-3xl font-bold">{metrics.totalRequests.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <ChartBarIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm">Success: {((metrics.successfulRequests/metrics.totalRequests)*100).toFixed(1)}%</span>
                </div>
              </div>
              <ChartBarIcon className="h-12 w-12 text-blue-200" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Response Time</p>
                <p className="text-3xl font-bold">{metrics.averageResponseTime}ms</p>
                <div className="flex items-center mt-2">
                  <ClockIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm">Avg last 24h</span>
                </div>
              </div>
              <ClockIcon className="h-12 w-12 text-green-200" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Active API Keys</p>
                <p className="text-3xl font-bold">{metrics.activeAPIKeys}</p>
                <div className="flex items-center mt-2">
                  <KeyIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm">Total: {metrics.totalAPIKeys}</span>
                </div>
              </div>
              <KeyIcon className="h-12 w-12 text-purple-200" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Error Rate</p>
                <p className="text-3xl font-bold">{((metrics.errorRequests/metrics.totalRequests)*100).toFixed(1)}%</p>
                <div className="flex items-center mt-2">
                  <BugAntIcon className="h-4 w-4 mr-1" />
                  <span className="text-sm">Errors: {metrics.errorRequests}</span>
                </div>
              </div>
              <ExclamationTriangleIcon className="h-12 w-12 text-orange-200" />
            </div>
          </div>
        </div>
      )}

      {/* ✅ API Usage Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">API Usage Trends (24h)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={apiUsageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="hour" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${value}:00`}
                />
                <YAxis yAxisId="left" orientation="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  labelFormatter={(value) => `${value}:00`}
                />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="requests"
                  fill="url(#requestGradient)"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={0.3}
                  name="Requests"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="responseTime"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  name="Response Time (ms)"
                />
                <Bar
                  yAxisId="left"
                  dataKey="errors"
                  fill="#ef4444"
                  name="Errors"
                  opacity={0.7}
                />
                <defs>
                  <linearGradient id="requestGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top API Endpoints</h3>
          <div className="space-y-4">
            {metrics?.topEndpoints.map((endpoint, index) => (
              <div key={endpoint.endpoint} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">#{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 font-mono text-sm">{endpoint.endpoint}</p>
                    <p className="text-xs text-slate-500">Last 24 hours</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-slate-900">{endpoint.requests.toLocaleString()}</p>
                  <p className="text-sm text-slate-500">requests</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ✅ API Keys Management */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">API Keys</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-slate-500">{apiKeys.length} total keys</span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Key Info</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Organization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Usage</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rate Limit</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Last Used</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {apiKeys.map((key) => (
                <tr key={key.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{key.name}</div>
                      <div className="text-sm text-slate-500 font-mono flex items-center">
                        {key.key.substring(0, 20)}...
                        <button
                          onClick={() => copyToClipboard(key.key)}
                          className="ml-2 text-slate-400 hover:text-slate-600"
                          title="Copy API Key"
                        >
                          <ClipboardDocumentIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{key.organizationName}</div>
                    <div className="text-sm text-slate-500">{key.permissions.length} permissions</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">{key.usageCount.toLocaleString()}</div>
                    <div className="text-sm text-slate-500">{key.errorCount} errors</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {key.rateLimitPerHour}/hour
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {key.lastUsed ? new Date(key.lastUsed).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(key.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setSelectedKey(key)}
                        className="text-slate-600 hover:text-purple-600 transition-colors p-1 rounded-md hover:bg-slate-100"
                        title="View Details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="text-slate-600 hover:text-indigo-600 transition-colors p-1 rounded-md hover:bg-slate-100"
                        title="Edit"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="text-slate-600 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-slate-100"
                        title="Revoke"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ API Endpoints Documentation */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">API Endpoints Performance</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Endpoint</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Version</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Requests (24h)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Response Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Error Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {endpoints.map((endpoint, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium mr-3 ${
                        endpoint.method === 'GET' ? 'bg-green-100 text-green-800' :
                        endpoint.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                        endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {endpoint.method}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-slate-900 font-mono">{endpoint.path}</div>
                        <div className="text-sm text-slate-500">{endpoint.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      endpoint.version === 'v2' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {endpoint.version}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {endpoint.requestsLast24h.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {endpoint.averageResponseTime}ms
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${
                      endpoint.errorRate < 1 ? 'text-green-600' :
                      endpoint.errorRate < 5 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {endpoint.errorRate}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {endpoint.deprecated ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <ExclamationTriangleIcon className="h-3 w-3 mr-1" />
                        Deprecated
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                        Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a
                      href={endpoint.documentation}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 hover:text-purple-900 mr-3"
                    >
                      <DocumentTextIcon className="h-4 w-4 inline" />
                    </a>
                    <button className="text-slate-600 hover:text-slate-900">
                      <ChartBarIcon className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ SurveyJS Developer Experience Analytics */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Developer Experience Analytics</h2>
              <p className="text-blue-100 text-sm">Powered by SurveyJS Pro • API satisfaction and usage insights</p>
            </div>
            <div className="flex items-center space-x-2 text-blue-100">
              <span className="text-sm">47 developers surveyed</span>
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div 
            ref={devAnalyticsRef}
            className="min-h-96 w-full"
            style={{ minHeight: '500px' }}
          >
            {/* SurveyJS developer experience analytics will render here */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIManagement;
