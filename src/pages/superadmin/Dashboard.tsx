// File: src/pages/superadmin/Dashboard.tsx - TYPESCRIPT FIXED VERSION
import React, { useState, useEffect } from 'react';
import { 
  UsersIcon, DocumentTextIcon, BuildingOfficeIcon, 
  ChartBarIcon, ArrowUpIcon, ArrowDownIcon,
  ExclamationTriangleIcon 
} from '@heroicons/react/24/outline';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import superAdminAPI, { ActivityItem, GrowthData, GrowthDataPoint, OrganizationData, SuperAdminDashboardStats } from '../../api/superAdminAPI';

const SuperAdminDashboard: React.FC = () => {
  // ✅ PROPER STATE TYPING - No more 'never[]' errors
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);
  
  const [stats, setStats] = useState<SuperAdminDashboardStats>({
    totalOrgs: 0,
    activeOrgs: 0,
    totalUsers: 0,
    totalSurveys: 0,
    totalResponses: 0
  });
  
  const [growth, setGrowth] = useState<GrowthData>({
    orgs: 0,
    users: 0,
    surveys: 0,
    responses: 0
  });
  
  // ✅ FIXED: Properly typed arrays
  const [orgs, setOrgs] = useState<OrganizationData[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [growthData, setGrowthData] = useState<GrowthDataPoint[]>([]);

  // ✅ API Data Fetching (rest remains same)
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('🚀 Fetching Super Admin Dashboard Data...');
        
        const [statsRes, growthRes, activityRes, orgsRes] = await Promise.allSettled([
          superAdminAPI.getDashboardStats(),
          superAdminAPI.getGrowthAnalytics(),
          superAdminAPI.getRecentActivity(),
          superAdminAPI.getOrganizations(1, 5)
        ]);
        
        // ✅ Now TypeScript won't complain - proper types match
        if (statsRes.status === 'fulfilled' && statsRes.value?.stats) {
          console.log('✅ Stats Data:', statsRes.value.stats);
          setStats(statsRes.value.stats);
          setGrowth(statsRes.value.growth || { orgs: 0, users: 0, surveys: 0, responses: 0 });
        }
        
        if (growthRes.status === 'fulfilled' && growthRes.value?.growthData) {
          console.log('✅ Growth Data:', growthRes.value.growthData);
          setGrowthData(growthRes.value.growthData); // ✅ No more TypeScript error
        }
        
        if (activityRes.status === 'fulfilled' && activityRes.value?.activities) {
          console.log('✅ Activity Data:', activityRes.value.activities);
          setRecentActivity(activityRes.value.activities); // ✅ No more TypeScript error
        }
        
        if (orgsRes.status === 'fulfilled' && orgsRes.value?.organizations) {
          console.log('✅ Organizations Data:', orgsRes.value.organizations);
          setOrgs(orgsRes.value.organizations); // ✅ No more TypeScript error
        }
        
        setRetryCount(0);
        
      } catch (err: any) {
        console.error('❌ Dashboard Data Error:', err);
        setError(err.message || 'Failed to load dashboard data');
        
        if (retryCount < 2) {
          setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, 2000 * (retryCount + 1));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [retryCount]);

  // Rest of component remains exactly same...
  // (JSX rendering code unchanged)
  
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  const GrowthIndicator: React.FC<{ value: number }> = ({ value }) => {
    const safeValue = value || 0;
    const isPositive = safeValue > 0;
    const isNeutral = safeValue === 0;
    
    return (
      <span className={`flex items-center text-sm ${
        isNeutral ? 'text-gray-500' : 
        isPositive ? 'text-green-500' : 'text-red-500'
      }`}>
        {!isNeutral && (
          isPositive ? 
            <ArrowUpIcon className="h-4 w-4 mr-1" /> : 
            <ArrowDownIcon className="h-4 w-4 mr-1" />
        )}
        {isNeutral ? '0%' : `${Math.abs(safeValue)}%`}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="px-6 py-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-96 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
        <div className="text-center mt-4">
          <p className="text-gray-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-8 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-md p-6">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-red-800">Dashboard Error</h3>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={handleRetry}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              Retry {retryCount > 0 && `(Attempt ${retryCount + 1})`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Super Admin Dashboard</h1>
        <p className="text-gray-600">System-wide overview and management</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-800">
              <BuildingOfficeIcon className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Organizations</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalOrgs}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <GrowthIndicator value={growth.orgs} />
            <span className="ml-2 text-gray-500">Since last month</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-800">
              <BuildingOfficeIcon className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Organizations</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.activeOrgs}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className="text-gray-500">Currently operational</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-800">
              <UsersIcon className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <GrowthIndicator value={growth.users} />
            <span className="ml-2 text-gray-500">Since last month</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-800">
              <DocumentTextIcon className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Surveys</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalSurveys}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <GrowthIndicator value={growth.surveys} />
            <span className="ml-2 text-gray-500">Since last month</span>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-indigo-100 text-indigo-800">
              <ChartBarIcon className="h-8 w-8" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Responses</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalResponses.toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <GrowthIndicator value={growth.responses} />
            <span className="ml-2 text-gray-500">Since last month</span>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Platform Growth</h2>
          <div className="h-80">
            {growthData && growthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={growthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="orgs" fill="#8884d8" name="Organizations" />
                  <Bar yAxisId="left" dataKey="surveys" fill="#82ca9d" name="Surveys" />
                  <Bar yAxisId="right" dataKey="responses" fill="#ffc658" name="Responses" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                <p>No growth data available</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.map((activity, index) => (
                <div key={activity.id || index} className="flex items-start">
                  <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-700 font-medium">
                      {activity.action.charAt(0)}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-500">{activity.entity}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activity</p>
            )}
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Organizations</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Users</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Surveys</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orgs && orgs.length > 0 ? (
                orgs.map((org, index) => (
                  <tr key={org.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-purple-700 font-medium">{org.name.charAt(0)}</span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{org.name}</div>
                          <div className="text-sm text-gray-500">{org.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${org.status === 'active' ? 'bg-green-100 text-green-800' : 
                          org.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'}`}>
                        {org.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{org.plan}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{org.usersCount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{org.surveysCount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(org.createdAt).toLocaleDateString()}
                    </td>
                   
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                    No organizations found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
