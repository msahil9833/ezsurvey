// src/pages/superadmin/UsersManagement.tsx - PRODUCTION READY

import {
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  ShieldCheckIcon,
  TrashIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import superAdminAPI from "../../api/superAdminAPI";

// ✅ TypeScript Interfaces with SurveyJS Analytics in mind
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "editor" | "viewer" | "superAdmin";
  status: "active" | "inactive" | "suspended" | "pending";
  organizationId: string;
  organizationName: string;
  organizationPlan: "free" | "pro" | "enterprise";
  createdAt: string;
  lastLogin: string | null;
  surveysCreated: number;
  responsesCollected: number;
  loginCount: number;
  avatarUrl?: string;
  isEmailVerified: boolean;
  phone?: string;
  timezone: string;
  language: string;
}

interface UserFilters {
  search: string;
  role: string;
  status: string;
  organization: string;
  plan: string;
}

interface UserStats {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  newThisWeek: number;
  superAdmins: number;
  admins: number;
  editors: number;
  viewers: number;
}

const UsersManagement: React.FC = () => {
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // ✅ Advanced Filters State
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "all",
    status: "all",
    organization: "all",
    plan: "all",
  });

  // ✅ Calculate User Statistics
  const calculateStats = (users: User[]): UserStats => {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    return {
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      inactive: users.filter((u) => u.status === "inactive").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      newThisWeek: users.filter((u) => new Date(u.createdAt) > oneWeekAgo)
        .length,
      superAdmins: users.filter((u) => u.role === "superAdmin").length,
      admins: users.filter((u) => u.role === "admin").length,
      editors: users.filter((u) => u.role === "editor").length,
      viewers: users.filter((u) => u.role === "viewer").length,
    };
  };
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  // ✅ REAL DATA LOADING
  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      try {
        console.log("🚀 Loading users and summary...");

        const [usersRes, summaryRes, orgsRes] = await Promise.all([
          superAdminAPI.getUsersAdvanced("page=1&limit=20"),
          superAdminAPI.getUsersSummary(),
          superAdminAPI.getOrganizations(1, 100), // For filter dropdown
        ]);

        setUsers(usersRes.users);
        setFilteredUsers(usersRes.users);
        setPagination((prev) => ({
          ...prev,
          total: usersRes.total,
          totalPages: usersRes.totalPages,
        }));

        // Transform summary to match interface
        setUserStats({
          total: summaryRes.total,
          active: summaryRes.active,
          inactive: summaryRes.inactive,
          suspended: summaryRes.suspended,
          newThisWeek: summaryRes.newThisWeek,
          superAdmins: summaryRes.roleDistribution.superAdmin,
          admins: summaryRes.roleDistribution.admin,
          editors: summaryRes.roleDistribution.editor,
          viewers: summaryRes.roleDistribution.viewer,
        });

        setOrganizations(orgsRes.organizations);

        console.log("✅ Users data loaded successfully");
      } catch (error: any) {
        console.error("❌ Failed to load users:", error);
        showNotification(error.message || "Failed to load users", "error");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  // ✅ REAL FILTER IMPLEMENTATION
  useEffect(() => {
    const loadFilteredUsers = async () => {
      try {
        const queryParams = new URLSearchParams({
          page: pagination.page.toString(),
          limit: pagination.limit.toString(),
        });

        if (filters.search) queryParams.append("search", filters.search);
        if (filters.role !== "all") queryParams.append("role", filters.role);
        if (filters.status !== "all")
          queryParams.append("status", filters.status);
        if (filters.organization !== "all") {
          const org = organizations.find(
            (o) => o.name === filters.organization
          );
          if (org) queryParams.append("organizationId", org.id);
        }
        if (filters.plan !== "all") queryParams.append("plan", filters.plan);

        const response = await superAdminAPI.getUsersAdvanced(
          queryParams.toString()
        );
        setFilteredUsers(response.users);
        setPagination((prev) => ({
          ...prev,
          total: response.total,
          totalPages: response.totalPages,
        }));
      } catch (error: any) {
        console.error("Failed to load filtered users:", error);
        showNotification("Failed to apply filters", "error");
      }
    };

    loadFilteredUsers();
  }, [filters, pagination.page]);

  // ✅ REAL USER ACTIONS
  const handleUserAction = async (action: string, userId: string) => {
    setActionLoading(userId);
    try {
      let message = "";

      if (action === "suspend") {
        await superAdminAPI.updateUserStatus(userId, "suspended");
        message = "User suspended successfully";
      } else if (action === "activate") {
        await superAdminAPI.updateUserStatus(userId, "active");
        message = "User activated successfully";
      } else if (action === "delete") {
        await superAdminAPI.deleteUser(userId);
        message = "User deleted successfully";
      } else if (action === "makeAdmin") {
        await superAdminAPI.updateUserRole(userId, "admin");
        message = "User promoted to admin successfully";
      }

      // Refresh user list
      const response = await superAdminAPI.getUsersAdvanced(
        `page=${pagination.page}&limit=${pagination.limit}`
      );
      setFilteredUsers(response.users);

      showNotification(message, "success");
    } catch (error: any) {
      showNotification(
        error.message || "Action failed. Please try again.",
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ✅ REAL USER DETAILS
  const handleViewDetails = async (user: User) => {
    try {
      setSelectedUser(user);
      setShowDetailsModal(true);

      // Load detailed user data
      const detailedUser = await superAdminAPI.getUserDetails(user.id);
      setSelectedUser(detailedUser);
    } catch (error: any) {
      console.error("Failed to load user details:", error);
      showNotification("Failed to load user details", "error");
    }
  };

  // ✅ Notification Helper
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

  // ✅ Get Status Badge
  const getStatusBadge = (status: string) => {
    const badges = {
      active: "bg-green-100 text-green-800 border-green-200",
      inactive: "bg-gray-100 text-gray-800 border-gray-200",
      suspended: "bg-red-100 text-red-800 border-red-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    };

    const icons = {
      active: <CheckCircleIcon className="h-3 w-3 mr-1" />,
      inactive: <ExclamationTriangleIcon className="h-3 w-3 mr-1" />,
      suspended: <ExclamationTriangleIcon className="h-3 w-3 mr-1" />,
      pending: <ClockIcon className="h-3 w-3 mr-1" />,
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

  // ✅ Get Role Badge
  const getRoleBadge = (role: string) => {
    const badges = {
      superAdmin: "bg-purple-100 text-purple-800 border-purple-200",
      admin: "bg-blue-100 text-blue-800 border-blue-200",
      editor: "bg-green-100 text-green-800 border-green-200",
      viewer: "bg-gray-100 text-gray-800 border-gray-200",
    };

    const icons = {
      superAdmin: <ShieldCheckIcon className="h-3 w-3 mr-1" />,
      admin: <ShieldCheckIcon className="h-3 w-3 mr-1" />,
      editor: <PencilIcon className="h-3 w-3 mr-1" />,
      viewer: <EyeIcon className="h-3 w-3 mr-1" />,
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
          badges[role as keyof typeof badges]
        }`}
      >
        {icons[role as keyof typeof icons]}
        {role === "superAdmin"
          ? "Super Admin"
          : role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  // ✅ Get Plan Badge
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

  if (loading) {
    return (
      <div className="px-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-slate-600">
              Loading users across all organizations...
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Analyzing user data and permissions...
            </p>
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
              Users Management
            </h1>
            <p className="text-slate-600 mt-2">
              Manage users across all organizations • {userStats?.total} total
              users
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <UserPlusIcon className="h-5 w-5 mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* ✅ Advanced Statistics Grid */}
      {userStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4  gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Total Users
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.total}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600">
                <CheckCircleIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Active</p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.active}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
                <ClockIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  New This Week
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.newThisWeek}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-100 text-red-600">
                <ExclamationTriangleIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Suspended</p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.suspended}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
                <ShieldCheckIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">
                  Super Admins
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.superAdmins}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600">
                <ShieldCheckIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Admins</p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.admins}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600">
                <PencilIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Editors</p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.editors}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-gray-100 text-gray-600">
                <EyeIcon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-500">Viewers</p>
                <p className="text-xl font-bold text-slate-900">
                  {userStats.viewers}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Advanced Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          <select
            value={filters.role}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, role: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Roles</option>
            <option value="superAdmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, status: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
          </select>

          <select
            value={filters.organization}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, organization: e.target.value }))
            }
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Organizations</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.name}>
                {org.name}
              </option>
            ))}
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
        </div>
      </div>

      {/* ✅ Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Organization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-sm">
                          {user.firstName.charAt(0)}
                          {user.lastName.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-slate-900">
                            {user.firstName} {user.lastName}
                          </div>
                          {user.isEmailVerified && (
                            <CheckCircleIcon
                              className="h-4 w-4 text-green-500 ml-2"
                              title="Email Verified"
                            />
                          )}
                        </div>
                        <div className="text-sm text-slate-500">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-slate-900">
                        {user.organizationName}
                      </div>
                      <div className="text-sm text-slate-500">
                        {getPlanBadge(user.organizationPlan)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900">
                      <div>{user.surveysCreated} surveys</div>
                      <div className="text-slate-500">
                        {user.responsesCollected} responses
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleDateString()
                      : "Never"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowDetailsModal(true);
                        }}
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
                      {user.role !== "superAdmin" && (
                        <>
                          {user.status === "active" ? (
                            <button
                              onClick={() =>
                                handleUserAction("suspend", user.id)
                              }
                              disabled={actionLoading === user.id}
                              className="text-slate-600 hover:text-yellow-600 transition-colors p-1 rounded-md hover:bg-slate-100 disabled:opacity-50"
                              title="Suspend"
                            >
                              {actionLoading === user.id ? (
                                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                              ) : (
                                <ExclamationTriangleIcon className="h-4 w-4" />
                              )}
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                handleUserAction("activate", user.id)
                              }
                              disabled={actionLoading === user.id}
                              className="text-slate-600 hover:text-green-600 transition-colors p-1 rounded-md hover:bg-slate-100 disabled:opacity-50"
                              title="Activate"
                            >
                              {actionLoading === user.id ? (
                                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                              ) : (
                                <CheckCircleIcon className="h-4 w-4" />
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleUserAction("delete", user.id)}
                            disabled={actionLoading === user.id}
                            className="text-slate-600 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-slate-100 disabled:opacity-50"
                            title="Delete"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ Empty State */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <svg
            className="h-12 w-12 text-slate-400 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
            />
          </svg>
          <h3 className="text-lg font-medium text-slate-900 mb-2">
            No users found
          </h3>
          <p className="text-slate-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}

      {/* ✅ User Details Modal */}
      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-slate-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowDetailsModal(false)}
            ></div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-6 py-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium text-slate-900">
                    User Details
                  </h3>
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Personal Information */}
                  <div>
                    <h4 className="font-medium text-slate-900 mb-4">
                      Personal Information
                    </h4>
                    <dl className="space-y-4">
                      <div className="flex items-center">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center flex-shrink-0 mr-4">
                          <span className="text-white font-bold">
                            {selectedUser.firstName.charAt(0)}
                            {selectedUser.lastName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="text-lg font-medium text-slate-900">
                            {selectedUser.firstName} {selectedUser.lastName}
                          </div>
                          <div className="text-sm text-slate-500">
                            {selectedUser.email}
                          </div>
                        </div>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Role
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {getRoleBadge(selectedUser.role)}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Status
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {getStatusBadge(selectedUser.status)}
                        </dd>
                      </div>

                      {selectedUser.phone && (
                        <div>
                          <dt className="text-sm font-medium text-slate-500">
                            Phone
                          </dt>
                          <dd className="text-sm text-slate-900 mt-1">
                            {selectedUser.phone}
                          </dd>
                        </div>
                      )}

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Email Verified
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.isEmailVerified ? (
                            <span className="text-green-600 flex items-center">
                              <CheckCircleIcon className="h-4 w-4 mr-1" />
                              Verified
                            </span>
                          ) : (
                            <span className="text-red-600 flex items-center">
                              <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                              Not Verified
                            </span>
                          )}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Timezone
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.timezone}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Language
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.language.toUpperCase()}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Organization & Activity */}
                  <div>
                    <h4 className="font-medium text-slate-900 mb-4">
                      Organization & Activity
                    </h4>
                    <dl className="space-y-4">
                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Organization
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          <div>{selectedUser.organizationName}</div>
                          <div className="mt-1">
                            {getPlanBadge(selectedUser.organizationPlan)}
                          </div>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Surveys Created
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.surveysCreated}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Responses Collected
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.responsesCollected.toLocaleString()}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Login Count
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.loginCount}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Account Created
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {new Date(
                            selectedUser.createdAt
                          ).toLocaleDateString()}
                        </dd>
                      </div>

                      <div>
                        <dt className="text-sm font-medium text-slate-500">
                          Last Login
                        </dt>
                        <dd className="text-sm text-slate-900 mt-1">
                          {selectedUser.lastLogin
                            ? new Date(
                                selectedUser.lastLogin
                              ).toLocaleDateString()
                            : "Never"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Close
                  </button>
                  <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                    Edit User
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;
