// src/types/index.ts

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'editor' | 'viewer';
  orgId?: string;
  createdAt: string;
  lastLogin?: string;
  status: 'active' | 'pending' | 'suspended';
}

export interface Organization {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  status: 'active' | 'pending' | 'suspended';
  subscriptionPlan: 'free' | 'pro' | 'premium';
  subscriptionEnd?: string;
  usersCount: number;
  surveysCount: number;
  responsesCount: number;
}

export interface Survey {
  id: string;
  orgId: string;
  title: string;
  description?: string;
  status: 'draft' | 'active' | 'closed';
  createdAt: string;
  lastUpdated: string;
  responsesCount: number;
  completionRate: number;
}

export interface SurveyQuestion {
  id: string;
  surveyId: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  order: number;
  options?: string[];
  validation?: any;
}

export type QuestionType = 
  | 'single_choice' 
  | 'number' 
  | 'multiple_choice'
  | 'likert_scale'
  | 'nps'
  | 'short_text'
  | 'long_text'
  | 'dropdown'
  | 'yes_no'
  | 'date'
  | 'ranking'
  | 'matrix'
  | 'file_upload';

export interface Response {
  id: string;
  surveyId: string;
  createdAt: string;
  completedAt?: string;
  answers: Record<string, any>;
}

   // src/types/index.ts
   export interface SurveyData {
     id: number;
     title: string;
     status: string;
     responses: number;
     completionRate: number;
   }
   
   export interface ResponseDataPoint {
     name: string;
     responses: number;
   }
   
   export interface ChartDataPoint {
     name: string;
     value: number;
   }
   
   export interface ActivityItem {
     id: number;
     action: string;
     entity: string;
     time: string;
   }
   
   export interface GrowthDataPoint {
     name: string;
     orgs: number;
     surveys: number;
     responses: number;
   }
