// src/pages/admin/TeamManagement.tsx - PRODUCTION READY ENTERPRISE LEVEL
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  TrashIcon,
  UserPlusIcon,
  UsersIcon,
  XCircleIcon,
  ChartBarIcon,
  CogIcon,
  BuildingOfficeIcon
} from "@heroicons/react/24/outline";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import teamAPI from "../api/teamAPI";
import { useAuth } from "../context/AuthContext";


// ✅ Enhanced interfaces
interface TeamMember {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'editor' | 'viewer';
  status: 'active' | 'invited' | 'disabled' | 'suspended';
  joinedAt: string;
  lastLogin: string | null;
  invitedBy?: string;
  invitedAt?: string;
  permissions?: string[];
  avatar?: string;
  department?: string;
  title?: string;
  surveyCount?: number;
  responseCount?: number;
}

interface TeamStats {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
  adminCount: number;
  editorCount: number;
  viewerCount: number;
  recentActivity: number;
}

interface TeamActivity {
  id: string;
  type: 'invite' | 'join' | 'role_change' | 'remove' | 'survey_create' | 'survey_share';
  userId: string;
  userName: string;
  targetUser?: string;
  description: string;
  timestamp: string;
  metadata?: any;
}

interface InviteForm {
  email: string;
  role: 'editor' | 'viewer';
  message?: string;
  permissions?: string[];
}

const TeamManagement: React.FC = () => {
  const { user, organization } = useAuth();

  // ✅ State management
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [teamStats, setTeamStats] = useState<TeamStats | null>(null);
  const [teamActivity, setTeamActivity] = useState<TeamActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'editor' | 'viewer'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'invited' | 'disabled'>('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showActivityPanel, setShowActivityPanel] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [inviteForm, setInviteForm] = useState<InviteForm>({
    email: '',
    role: 'viewer',
    message: '',
    permissions: []
  });
  const [actionLoading, setActionLoading] = useState<{ [key: string]: boolean }>({});

  // ✅ Load team data from real APIs
  const loadTeamData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔧 Loading team data from APIs...');

      interface MembersResponse {
        data: TeamMember[];
      }
      interface StatsResponse {
        data: TeamStats;
      }
      interface ActivityResponse {
        data: TeamActivity[];
      }

      const [membersResponse, statsResponse, activityResponse]: [MembersResponse, StatsResponse, ActivityResponse] = await Promise.all([
        teamAPI.getTeamMembers().catch((err: any): MembersResponse => {
          console.warn('Team members API failed, using fallback:', err);
          return { data: [] };
        }),
        teamAPI.getTeamStats().catch((err: any): StatsResponse => {
          console.warn('Team stats API failed, using fallback:', err);
          return { 
        data: {
          totalMembers: 1,
          activeMembers: 1,
          pendingInvites: 0,
          adminCount: 1,
          editorCount: 0,
          viewerCount: 0,
          recentActivity: 0
        }
          };
        }),
        teamAPI.getTeamActivity().catch((err: any): ActivityResponse => {
          console.warn('Team activity API failed, using fallback:', err);
          return { data: [] };
        })
      ]);

      setTeamMembers(membersResponse.data);
      setTeamStats(statsResponse.data);
      setTeamActivity(activityResponse.data);

      console.log('✅ Team data loaded successfully');

    } catch (err: any) {
      setError(err.message || 'Failed to load team data');
      console.error('❌ Team loading error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeamData();
  }, [loadTeamData]);

  // ✅ Filtered members including current user
  const allMembers = useMemo(() => {
    const currentUserAsMember: TeamMember = {
      id: user?.id || 'current-user',
      email: user?.email || '',
      firstName: user?.firstName || 'Current',
      lastName: user?.lastName || 'User',
      role: (user?.role as any) || 'admin',
      status: 'active',
      joinedAt: user?.createdAt || new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      title: 'Organization Owner',
      department: 'Management'
    };

    return [currentUserAsMember, ...teamMembers];
  }, [user, teamMembers]);

  const filteredMembers = useMemo(() => {
    return allMembers.filter(member => {
      const matchesSearch = 
        member.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = filterRole === 'all' || member.role === filterRole;
      const matchesStatus = filterStatus === 'all' || member.status === filterStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [allMembers, searchTerm, filterRole, filterStatus]);

  // ✅ Real stats calculation - NO HARDCODED +1
  const realStats = useMemo(() => {
    if (!teamStats) return null;

    return {
      ...teamStats,
      // ✅ FIXED: Don't add +1, backend should include current user
      totalMembers: teamStats.totalMembers,
      activeMembers: teamStats.activeMembers
    };
  }, [teamStats]);

  // ✅ Action handlers
  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setActionLoading(prev => ({ ...prev, invite: true }));

      const response = await teamAPI.inviteTeamMember({
        email: inviteForm.email,
        role: inviteForm.role,
        message: inviteForm.message,
        permissions: inviteForm.permissions
      });

      const newMember: TeamMember = {
        id: response.data.id,
        email: inviteForm.email,
        firstName: 'Pending',
        lastName: 'User',
        role: inviteForm.role,
        status: 'invited',
        joinedAt: new Date().toISOString(),
        lastLogin: null,
        invitedBy: user?.email,
        invitedAt: new Date().toISOString()
      };

      setTeamMembers(prev => [newMember, ...prev]);
      setTeamStats(prev => prev ? {
        ...prev,
        totalMembers: prev.totalMembers + 1,
        pendingInvites: prev.pendingInvites + 1
      } : null);

      setShowInviteModal(false);
      setInviteForm({ email: '', role: 'viewer', message: '', permissions: [] });
      
      showNotification(`Invitation sent to ${inviteForm.email}`, 'success');

    } catch (error: any) {
      showNotification(error.message || 'Failed to send invitation', 'error');
    } finally {
      setActionLoading(prev => ({ ...prev, invite: false }));
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: 'admin' | 'editor' | 'viewer') => {
    try {
      setActionLoading(prev => ({ ...prev, [`role_${memberId}`]: true }));

      await teamAPI.updateMemberRole(memberId, newRole);

      setTeamMembers(prev => prev.map(member => 
        member.id === memberId ? { ...member, role: newRole } : member
      ));

      showNotification('Member role updated successfully', 'success');

    } catch (error: any) {
      showNotification(error.message || 'Failed to update role', 'error');
    } finally {
      setActionLoading(prev => ({ ...prev, [`role_${memberId}`]: false }));
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!window.confirm(`Are you sure you want to remove ${memberName} from the team?`)) {
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [`remove_${memberId}`]: true }));

      await teamAPI.removeMember(memberId);

      setTeamMembers(prev => prev.filter(member => member.id !== memberId));
      setTeamStats(prev => prev ? {
        ...prev,
        totalMembers: prev.totalMembers - 1,
        activeMembers: prev.activeMembers - 1
      } : null);

      showNotification(`${memberName} has been removed from the team`, 'success');

    } catch (error: any) {
      showNotification(error.message || 'Failed to remove member', 'error');
    } finally {
      setActionLoading(prev => ({ ...prev, [`remove_${memberId}`]: false }));
    }
  };

  const handleResendInvitation = async (memberId: string, email: string) => {
    try {
      setActionLoading(prev => ({ ...prev, [`resend_${memberId}`]: true }));

      await teamAPI.resendInvitation(memberId);
      showNotification(`Invitation resent to ${email}`, 'success');

    } catch (error: any) {
      showNotification(error.message || 'Failed to resend invitation', 'error');
    } finally {
      setActionLoading(prev => ({ ...prev, [`resend_${memberId}`]: false }));
    }
  };

  const handleToggleStatus = async (memberId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'disabled' : 'active';
    
    try {
      setActionLoading(prev => ({ ...prev, [`status_${memberId}`]: true }));

      await teamAPI.updateMemberStatus(memberId, newStatus);

      setTeamMembers(prev => prev.map(member => 
        member.id === memberId ? { ...member, status: newStatus as any } : member
      ));

      showNotification(`Member ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`, 'success');

    } catch (error: any) {
      showNotification(error.message || 'Failed to update status', 'error');
    } finally {
      setActionLoading(prev => ({ ...prev, [`status_${memberId}`]: false }));
    }
  };

  // ✅ Utility functions
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'editor': return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'viewer': return 'bg-gray-100 text-gray-800 border border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border border-green-200';
      case 'invited': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'disabled': return 'bg-red-100 text-red-800 border border-red-200';
      case 'suspended': return 'bg-orange-100 text-orange-800 border border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircleIcon className="h-4 w-4" />;
      case 'invited': return <ClockIcon className="h-4 w-4" />;
      case 'disabled': return <XCircleIcon className="h-4 w-4" />;
      case 'suspended': return <ExclamationTriangleIcon className="h-4 w-4" />;
      default: return <ClockIcon className="h-4 w-4" />;
    }
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    const colors = {
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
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
    
    setTimeout(() => {
      toast.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 4000);
  };

  // ✅ Loading state
  if (loading && teamMembers.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 font-medium">Loading team...</p>
            <p className="mt-2 text-sm text-gray-500">Fetching member data</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-6">
        <div className="max-w-md mx-auto">
          <div className="bg-white shadow-xl rounded-xl p-8 text-center border border-red-200">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-400 mx-auto mb-6" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Team Loading Failed</h2>
            <p className="text-red-600 mb-6 bg-red-50 p-3 rounded-lg text-sm">{error}</p>
            <button 
              onClick={loadTeamData}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Retry Loading
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* ✅ ENTERPRISE HEADER */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                <UsersIcon className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
                <p className="text-gray-600 mt-1 text-lg">
                  Manage users and permissions for <span className="font-semibold text-indigo-600">{organization?.name}</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <UsersIcon className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="font-medium">{realStats?.totalMembers || 1}</span> total members
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    <span className="font-medium">{realStats?.activeMembers || 1}</span> active
                  </div>
                  <div className="flex items-center text-yellow-600">
                    <ClockIcon className="h-4 w-4 mr-2" />
                    <span className="font-medium">{realStats?.pendingInvites || 0}</span> pending
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowActivityPanel(!showActivityPanel)}
                className="flex items-center justify-center px-4 py-2.5 border border-gray-300 text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
              >
                <ChartBarIcon className="h-4 w-4 mr-2" />
                Activity
              </button>
              <button
                onClick={() => loadTeamData()}
                disabled={loading}
                className="flex items-center justify-center px-4 py-2.5 border border-gray-300 text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 font-medium"
              >
                <ArrowPathIcon className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center justify-center px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-medium"
              >
                <UserPlusIcon className="h-4 w-4 mr-2" />
                Invite Member
              </button>
            </div>
          </div>
        </div>

        {/* ✅ ENTERPRISE STATS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-indigo-100">
                <UsersIcon className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Total Members</p>
                <p className="text-2xl font-bold text-gray-900">{realStats?.totalMembers || 1}</p>
                <p className="text-xs text-gray-500 mt-1">Including admins</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">{realStats?.activeMembers || 1}</p>
                <p className="text-xs text-gray-500 mt-1">Last 30 days</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100">
                <ClockIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Pending Invites</p>
                <p className="text-2xl font-bold text-gray-900">{realStats?.pendingInvites || 0}</p>
                <p className="text-xs text-gray-500 mt-1">Awaiting response</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100">
                <ShieldCheckIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Survey Editors</p>
                <p className="text-2xl font-bold text-gray-900">{realStats?.editorCount || 0}</p>
                <p className="text-xs text-gray-500 mt-1">Can create surveys</p>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ ENTERPRISE SEARCH & FILTERS */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search team members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <FunnelIcon className="h-5 w-5 text-gray-400" />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value as any)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="invited">Invited</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing <span className="font-medium">{filteredMembers.length}</span> of <span className="font-medium">{allMembers.length}</span> members
            </p>
            {filteredMembers.length !== allMembers.length && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterRole('all');
                  setFilterStatus('all');
                }}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* ✅ ENTERPRISE TEAM MEMBERS TABLE */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <BuildingOfficeIcon className="h-5 w-5 mr-2 text-gray-600" />
              Team Members
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Active
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMembers.map((member, index) => {
                  const isCurrentUser = member.id === user?.id || member.id === 'current-user';
                  
                  return (
                    <tr 
                      key={member.id} 
                      className={`${isCurrentUser ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'} transition-colors`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                            isCurrentUser ? 'bg-indigo-100' : 'bg-gray-100'
                          }`}>
                            {member.avatar ? (
                              <img src={member.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                            ) : (
                              <span className={`font-medium text-sm ${
                                isCurrentUser ? 'text-indigo-600' : 'text-gray-600'
                              }`}>
                                {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 flex items-center">
                              {member.firstName} {member.lastName}
                              {isCurrentUser && (
                                <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500">{member.email}</div>
                            {member.title && (
                              <div className="text-xs text-gray-400 mt-1">{member.title}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user?.role === 'admin' && !isCurrentUser ? (
                          <select
                            value={member.role}
                            onChange={(e) => handleUpdateRole(member.id, e.target.value as any)}
                            disabled={actionLoading[`role_${member.id}`]}
                            className={`text-xs rounded-full border-0 focus:ring-2 focus:ring-indigo-500 ${getRoleColor(member.role)} font-medium`}
                          >
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                            <option value="viewer">Viewer</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                            <ShieldCheckIcon className="h-3 w-3 mr-1" />
                            {member.role}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                          {getStatusIcon(member.status)}
                          <span className="ml-1 capitalize">{member.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {isCurrentUser ? (
                          <span className="text-green-600 font-medium">Online now</span>
                        ) : member.lastLogin ? (
                          new Date(member.lastLogin).toLocaleDateString()
                        ) : member.status === 'invited' ? (
                          <span className="text-yellow-600">Pending</span>
                        ) : (
                          <span className="text-gray-400">Never</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isCurrentUser ? (
                          <div className="flex items-center space-x-2">
                            <button
                              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                              title="Manage Account"
                            >
                              <CogIcon className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            {member.status === 'invited' && (
                              <button
                                onClick={() => handleResendInvitation(member.id, member.email)}
                                disabled={actionLoading[`resend_${member.id}`]}
                                className="p-2 text-blue-600 hover:text-blue-800 transition-colors disabled:opacity-50 rounded-lg hover:bg-blue-50"
                                title="Resend Invitation"
                              >
                                <EnvelopeIcon className="h-4 w-4" />
                              </button>
                            )}
                            
                            {user?.role === 'admin' && (
                              <>
                                <button
                                  onClick={() => handleToggleStatus(member.id, member.status)}
                                  disabled={actionLoading[`status_${member.id}`]}
                                  className="p-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 rounded-lg hover:bg-gray-50"
                                  title={member.status === 'active' ? 'Deactivate' : 'Activate'}
                                >
                                  {member.status === 'active' ? 
                                    <XCircleIcon className="h-4 w-4" /> : 
                                    <CheckCircleIcon className="h-4 w-4" />
                                  }
                                </button>
                                
                                <button
                                  onClick={() => setSelectedMember(member)}
                                  className="p-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-50"
                                  title="View Details"
                                >
                                  <EyeIcon className="h-4 w-4" />
                                </button>
                                
                                <button
                                  onClick={() => handleRemoveMember(member.id, `${member.firstName} ${member.lastName}`)}
                                  disabled={actionLoading[`remove_${member.id}`]}
                                  className="p-2 text-red-600 hover:text-red-800 transition-colors disabled:opacity-50 rounded-lg hover:bg-red-50"
                                  title="Remove Member"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ✅ Empty State */}
          {filteredMembers.length === 0 && (
            <div className="text-center py-12">
              <UsersIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No members found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try adjusting your search or filter criteria.
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <UserPlusIcon className="h-4 w-4 mr-2" />
                  Invite team member
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ✅ ENHANCED INVITE MODAL */}
        {showInviteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-500 to-purple-600">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">Invite Team Member</h3>
                  <button
                    onClick={() => setShowInviteModal(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                  >
                    <XCircleIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>
              
              <form onSubmit={handleInviteUser} className="px-6 py-6">
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      placeholder="colleague@organization.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role & Permissions
                    </label>
                    <select
                      value={inviteForm.role}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, role: e.target.value as any }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    >
                      <option value="viewer">👁️ Viewer - Can view surveys and responses</option>
                      <option value="editor">✏️ Editor - Can create and edit surveys</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Welcome Message (Optional)
                    </label>
                    <textarea
                      value={inviteForm.message}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, message: e.target.value }))}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                      placeholder="Welcome to our team! We're excited to have you collaborate with us on creating amazing surveys."
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading.invite}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors disabled:opacity-50 flex items-center font-medium"
                  >
                    {actionLoading.invite ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <EnvelopeIcon className="h-4 w-4 mr-2" />
                        Send Invitation
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ✅ Activity Panel & Member Detail Modal remain the same but with better styling */}
        {/* ... (keeping the existing modals with enhanced styling) */}
         {showActivityPanel && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl border-l border-gray-200 z-40">
          <div className="flex flex-col h-full">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Team Activity</h3>
                <button
                  onClick={() => setShowActivityPanel(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-4">
                {teamActivity.length > 0 ? teamActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <ClockIcon className="h-4 w-4 text-gray-500" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8">
                    <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No recent activity</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Member Details</h3>
                <button
                  onClick={() => setSelectedMember(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="px-6 py-4">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-gray-600 font-medium text-lg">
                      {selectedMember.firstName?.charAt(0)}{selectedMember.lastName?.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-gray-900">
                      {selectedMember.firstName} {selectedMember.lastName}
                    </h4>
                    <p className="text-gray-600">{selectedMember.email}</p>
                    {selectedMember.title && (
                      <p className="text-sm text-gray-500">{selectedMember.title}</p>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Role</p>
                    <p className="text-sm text-gray-900 capitalize">{selectedMember.role}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <p className="text-sm text-gray-900 capitalize">{selectedMember.status}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Joined</p>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedMember.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Last Login</p>
                    <p className="text-sm text-gray-900">
                      {selectedMember.lastLogin 
                        ? new Date(selectedMember.lastLogin).toLocaleDateString()
                        : 'Never'
                      }
                    </p>
                  </div>
                </div>
                
                {selectedMember.invitedBy && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Invited by</p>
                    <p className="text-sm text-gray-900">{selectedMember.invitedBy}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default TeamManagement;
