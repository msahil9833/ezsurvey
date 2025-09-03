// src/api/teamAPI.ts - PRODUCTION READY TEAM API SERVICE

import api from './axios';

// ✅ Team interfaces
export interface TeamMember {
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
}

export interface TeamStats {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
  adminCount: number;
  editorCount: number;
  viewerCount: number;
  recentActivity: number;
}

export interface TeamActivity {
  id: string;
  type: 'invite' | 'join' | 'role_change' | 'remove' | 'survey_create' | 'survey_share';
  userId: string;
  userName: string;
  targetUser?: string;
  description: string;
  timestamp: string;
  metadata?: any;
}

export interface InviteRequest {
  email: string;
  role: 'editor' | 'viewer';
  message?: string;
  permissions?: string[];
}

class TeamAPIService {

  /**
   * Get all team members
   */
  async getTeamMembers(): Promise<{ message: string; data: TeamMember[] }> {
    try {
      const response = await api.get<{ message: string; data: TeamMember[] }>('/team/members');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch team members');
    }
  }

  /**
   * Get team statistics
   */
  async getTeamStats(): Promise<{ message: string; data: TeamStats }> {
    try {
      const response = await api.get<{ message: string; data: TeamStats }>('/team/stats');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch team statistics');
    }
  }

  /**
   * Get team activity
   */
  async getTeamActivity(): Promise<{ message: string; data: TeamActivity[] }> {
    try {
      const response = await api.get<{ message: string; data: TeamActivity[] }>('/team/activity');
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch team activity');
    }
  }

  /**
   * Invite team member
   */
  async inviteTeamMember(inviteData: InviteRequest): Promise<{ message: string; data: { id: string } }> {
    try {
      const response = await api.post<{ message: string; data: { id: string } }>('/team/invite', inviteData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to invite team member');
    }
  }

  /**
   * Update member role
   */
  async updateMemberRole(memberId: string, role: string): Promise<{ message: string }> {
    try {
      const response = await api.put<{ message: string }>(`/team/members/${memberId}/role`, { role });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to update member role');
    }
  }

  /**
   * Update member status
   */
  async updateMemberStatus(memberId: string, status: string): Promise<{ message: string }> {
    try {
      const response = await api.put<{ message: string }>(`/team/members/${memberId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to update member status');
    }
  }

  /**
   * Remove team member
   */
  async removeMember(memberId: string): Promise<{ message: string }> {
    try {
      const response = await api.delete<{ message: string }>(`/team/members/${memberId}`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to remove team member');
    }
  }

  /**
   * Resend invitation
   */
  async resendInvitation(memberId: string): Promise<{ message: string }> {
    try {
      const response = await api.post<{ message: string }>(`/team/members/${memberId}/resend-invite`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to resend invitation');
    }
  }

  /**
   * Enhanced error handling
   */
  private handleError(error: any, defaultMessage: string): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
      if (data.errors && Array.isArray(data.errors)) {
        return new Error(data.errors.join(', '));
      }
      
      if (data.message) {
        return new Error(data.message);
      }
    }
    
    if (error.response?.status) {
      switch (error.response.status) {
        case 400:
          return new Error('Invalid request. Please check your data.');
        case 401:
          return new Error('You are not authorized to perform this action.');
        case 403:
          return new Error('Access denied. Insufficient permissions.');
        case 404:
          return new Error('Team member not found.');
        case 409:
          return new Error('User already exists in the team.');
        case 429:
          return new Error('Too many requests. Please try again later.');
        case 500:
          return new Error('Server error. Please try again later.');
        default:
          return new Error(defaultMessage);
      }
    }
    
    return new Error(defaultMessage);
  }
}

export default new TeamAPIService();
