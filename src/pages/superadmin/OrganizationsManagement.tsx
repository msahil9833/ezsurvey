// File: src/pages/superadmin/OrganizationsManagement.tsx - REAL API INTEGRATION
import {
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  UsersIcon
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import superAdminAPI, {
  OrganizationData,
  OrganizationsSummary,
} from "../../api/superAdminAPI";

interface FilterState {
  search: string;
  status: string;
  plan: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

const OrganizationsManagement: React.FC = () => {
  // ✅ State Management
  const [organizations, setOrganizations] = useState<OrganizationData[]>([]);
  const [filteredOrgs, setFilteredOrgs] = useState<OrganizationData[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<OrganizationData | null>(null);
  const [summary, setSummary] = useState<OrganizationsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // ✅ Filters State
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "all",
    plan: "all",
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // ✅ Load Organizations with Real API
  const loadOrganizations = async () => {
    setLoading(true);
    try {
      console.log("🚀 Loading organizations with filters:", filters);

      // Build query parameters
      const queryParams = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });

      if (filters.search) queryParams.append("search", filters.search);
      if (filters.status !== "all")
        queryParams.append("status", filters.status);
      if (filters.plan !== "all") queryParams.append("plan", filters.plan);

      // ✅ REAL API CALL
      const response = await superAdminAPI.getOrganizationsAdvanced(
        queryParams.toString()
      );

      setOrganizations(response.organizations);
      setPagination((prev) => ({
        ...prev,
        total: response.total,
        totalPages: response.totalPages,
      }));

      console.log("✅ Organizations loaded:", response.organizations.length);
    } catch (error) {
      console.error("❌ Failed to load organizations:", error);
      showNotification("Failed to load organizations", "error");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Load Summary Stats
  const loadSummary = async () => {
    try {
      const summaryData = await superAdminAPI.getOrganizationsSummary();
      setSummary(summaryData);
      console.log("✅ Summary loaded:", summaryData);
    } catch (error) {
      console.error("❌ Failed to load summary:", error);
    }
  };

  // ✅ Initial Load
  useEffect(() => {
    Promise.all([loadOrganizations(), loadSummary()]);
  }, []);

  // ✅ Reload on Filter/Pagination Change
  useEffect(() => {
    loadOrganizations();
  }, [filters, pagination.page]);

  // ✅ Handle Organization Details
  const handleViewDetails = async (org: OrganizationData) => {
    try {
      setSelectedOrg(org);
      setShowDetailsModal(true);

      // Load detailed organization data
      const detailedData = await superAdminAPI.getOrganizationDetails(org.id);
      setSelectedOrg(detailedData.organization);
    } catch (error) {
      console.error("❌ Failed to load organization details:", error);
      showNotification("Failed to load organization details", "error");
    }
  };

  // ✅ Notification Helper (same as before)
  const showNotification = (
    message: string,
    type: "success" | "error" | "info"
  ) => {
    const colors = {
      success: "#10B981",
      error: "#EF4444",
      info: "#3B82F6",
    };

    const toast = document.createElement("div");
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 12px 16px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 300px;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => (toast.style.transform = "translateX(0)"), 100);
    setTimeout(() => {
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 4000);
  };

  // ✅ Status & Plan Badge Components (same as before)
  const getStatusBadge = (status: string) => {
    const badges = {
      active: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      suspended: "bg-red-100 text-red-800 border-red-200",
      inactive: "bg-gray-100 text-gray-800 border-gray-200",
    };

    const icons = {
      active: <CheckCircleIcon className="h-3 w-3 mr-1" />,
      pending: <ClockIcon className="h-3 w-3 mr-1" />,
      suspended: <ExclamationTriangleIcon className="h-3 w-3 mr-1" />,
      inactive: <ExclamationTriangleIcon className="h-3 w-3 mr-1" />,
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
          badges[status as keyof typeof badges]
        }`}
      >
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPlanBadge = (plan: string) => {
    const badges = {
      free: "bg-blue-100 text-blue-800",
      pro: "bg-purple-100 text-purple-800",
      enterprise: "bg-indigo-100 text-indigo-800",
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          badges[plan as keyof typeof badges]
        }`}
      >
        {plan.toUpperCase()}
      </span>
    );
  };

  if (loading && organizations.length === 0) {
    return (
      <div className="px-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">Loading organizations...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 max-w-7xl mx-auto">
      {/* ✅ Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Organizations Management
            </h1>
            <p className="text-slate-600 mt-2">
              View and manage all organizations across the platform •{" "}
              {summary?.totalOrganizations || 0} total organizations
            </p>
          </div>
          {/* ✅ REMOVED ADD BUTTON - View Only */}
        </div>
      </div>

      {/* ✅ Summary Stats with Real Data */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600">
                <CheckCircleIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Active Organizations
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {summary.activeOrganizations}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                <UsersIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {summary.totalUsers}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
                <DocumentTextIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Total Surveys
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {summary.totalSurveys}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600">
                <ChartBarIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Total Responses
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {summary.totalResponses.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search organizations..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={filters.plan}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, plan: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Plans</option>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="enterprise">Enterprise</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, sortBy: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="createdAt">Created Date</option>
            <option value="name">Name</option>
            <option value="usersCount">User Count</option>
            <option value="surveysCount">Survey Count</option>
          </select>
        </div>
      </div>

      {/* ✅ Organizations Table - View Only */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Plan
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Users
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Surveys
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Responses
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  View
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {organizations.map((org) => (
                <tr
                  key={org.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-sm">
                          {org.name.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-slate-900">
                          {org.name}
                        </div>
                        <div className="text-sm text-slate-500 max-w-xs truncate">
                          {org.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(org.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getPlanBadge(org.plan)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {org.usersCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {org.surveysCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                    {org.responsesCount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {new Date(org.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {/* ✅ ONLY VIEW ACTION */}
                    <button
                      onClick={() => handleViewDetails(org)}
                      className="text-slate-600 hover:text-purple-600 transition-colors p-2 rounded-md hover:bg-slate-100"
                      title="View Details"
                    >
                      <EyeIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ✅ Pagination */}
        {pagination.totalPages > 1 && (
  <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
    {/* ✅ MOBILE VERSION - Previous/Next Only */}
    <div className="flex-1 flex justify-between sm:hidden">
      <button
        onClick={() =>
          setPagination((prev) => ({
            ...prev,
            page: Math.max(1, prev.page - 1),
          }))
        }
        disabled={pagination.page === 1}
        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      <span className="text-sm text-gray-700 flex items-center">
        Page {pagination.page} of {pagination.totalPages}
      </span>
      <button
        onClick={() =>
          setPagination((prev) => ({
            ...prev,
            page: Math.min(prev.totalPages, prev.page + 1),
          }))
        }
        disabled={pagination.page === pagination.totalPages}
        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>

    {/* ✅ DESKTOP VERSION - Full Pagination with Numbers */}
    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
      <div>
        <p className="text-sm text-gray-700">
          Showing{" "}
          <span className="font-medium">
            {(pagination.page - 1) * pagination.limit + 1}
          </span>{" "}
          to{" "}
          <span className="font-medium">
            {Math.min(
              pagination.page * pagination.limit,
              pagination.total
            )}
          </span>{" "}
          of <span className="font-medium">{pagination.total}</span>{" "}
          results
        </p>
      </div>
      
      {/* ✅ PAGINATION CONTROLS */}
      <div>
        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
          {/* ✅ PREVIOUS BUTTON */}
          <button
            onClick={() =>
              setPagination((prev) => ({
                ...prev,
                page: Math.max(1, prev.page - 1),
              }))
            }
            disabled={pagination.page === 1}
            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="sr-only">Previous</span>
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>

          {/* ✅ PAGE NUMBERS */}
          {(() => {
            const currentPage = pagination.page;
            const totalPages = pagination.totalPages;
            const pages: (number | string)[] = [];
            
            // Logic for showing page numbers
            if (totalPages <= 7) {
              // Show all pages if 7 or fewer
              for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
              }
            } else {
              // Show ellipsis logic for more than 7 pages
              if (currentPage <= 4) {
                // Show first 5 pages, ellipsis, last page
                for (let i = 1; i <= 5; i++) {
                  pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
              } else if (currentPage >= totalPages - 3) {
                // Show first page, ellipsis, last 5 pages
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                  pages.push(i);
                }
              } else {
                // Show first page, ellipsis, current-1, current, current+1, ellipsis, last page
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                  pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
              }
            }

            return pages.map((page, index) => {
              if (page === '...') {
                return (
                  <span
                    key={`ellipsis-${index}`}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                  >
                    ...
                  </span>
                );
              }

              const pageNumber = page as number;
              const isCurrentPage = pageNumber === currentPage;

              return (
                <button
                  key={pageNumber}
                  onClick={() =>
                    setPagination((prev) => ({
                      ...prev,
                      page: pageNumber,
                    }))
                  }
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                    isCurrentPage
                      ? 'z-10 bg-purple-50 border-purple-500 text-purple-600'
                      : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            });
          })()}

          {/* ✅ NEXT BUTTON */}
          <button
            onClick={() =>
              setPagination((prev) => ({
                ...prev,
                page: Math.min(prev.totalPages, prev.page + 1),
              }))
            }
            disabled={pagination.page === pagination.totalPages}
            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="sr-only">Next</span>
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </nav>
      </div>
    </div>
  </div>
)}
      </div>

      {/* ✅ Organization Details Modal (same as before with view-only) */}
      {showDetailsModal && selectedOrg && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
             <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-slate-500 bg-opacity-75 transition-opacity" onClick={() => setShowDetailsModal(false)}></div>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-6 py-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium text-slate-900">Organization Details</h3>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-4">Basic Information</h4>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Name</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.name}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Description</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.description}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Website</dt>
                        <dd className="text-sm text-slate-900">
                          <a href={selectedOrg.website} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:text-purple-800">
                            {selectedOrg.website}
                          </a>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Industry</dt>
                        <dd className="text-sm text-slate-900 capitalize">{selectedOrg.industry}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Size</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.size} employees</dd>
                      </div>
                    </dl>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-900 mb-4">Usage & Statistics</h4>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Status</dt>
                        <dd className="text-sm text-slate-900">{getStatusBadge(selectedOrg.status)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Plan</dt>
                        <dd className="text-sm text-slate-900">{getPlanBadge(selectedOrg.plan)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Users</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.usersCount}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Surveys</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.surveysCount}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Responses</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg.responsesCount.toLocaleString()}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Monthly Limit</dt>
                        <dd className="text-sm text-slate-900">{selectedOrg?.monthlyResponseLimit?.toLocaleString()}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-slate-500">Created</dt>
                        <dd className="text-sm text-slate-900">{new Date(selectedOrg.createdAt).toLocaleDateString()}</dd>
                      </div>
                    
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationsManagement;
