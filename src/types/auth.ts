export enum UserRole {
  SUPER_ADMIN = 'superAdmin',
  ADMIN = 'admin', 
  EDITOR = 'editor',
  VIEWER = 'viewer'
}

export type UserRoleType = 'superAdmin' | 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRoleType;
  organizationId: string;
  status?: string;
  organization?: {
    id: string;
    name: string;
    plan: string;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  role?: UserRoleType;
  isSuperAdmin?: boolean;
}

export interface AuthResponse {
  message: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRoleType;
    organizationId: string;
    status: string;
  };
  organization: {
    id: string;
    name: string;
    plan: string;
    status: string;
  };
  token: string;
}
