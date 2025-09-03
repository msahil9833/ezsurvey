// src/services/surveyAPI.ts
import api, { publicAPI } from './axios';

// ✅ Survey Types
export interface Survey {
  schema: any;
  id: string;
  title: string;
  description?: string;
  questions: any;
  organizationId: string;
  createdById: string;
  status: 'draft' | 'active' | 'closed' | 'archived';
  isTemplate: boolean;
  createdAt: string;
  updatedAt: string;
  settings?: any;
  startDate?: string;
  endDate?: string;
  slug?: string;
  _count?: {
    responses: number;
  };
}

export interface CreateSurveyRequest {
  title: string;
  description?: string;
  questions: any;
  settings?: any;
  isTemplate?: boolean;
}

export interface UpdateSurveyRequest {
  title?: string;
  description?: string;
  questions?: any;
  settings?: any;
  status?: 'draft' | 'active' | 'closed' | 'archived';
}

export interface SurveyListResponse {
  message: string;
  data: Survey[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SurveyResponse {
  message: string;
  data: Survey;
}

export interface SurveyStats {
  totalResponses: number;
  completedResponses: number;
  completionRate: number;
  averageTime: number;
  lastResponseAt?: string;
}

// ✅ Production-Grade Survey API Service
class SurveyAPIService {
  // Create new survey
  async createSurvey(surveyData: CreateSurveyRequest): Promise<SurveyResponse> {
    try {
      const response = await api.post<SurveyResponse>('/surveys', surveyData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to create survey');
    }
  }

  // Get all surveys with pagination
  async getSurveys(page = 1, limit = 10): Promise<SurveyListResponse> {
    try {
      const response = await api.get<SurveyListResponse>(`/surveys?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch surveys');
    }
  }

  // Get single survey by ID
  async getSurvey(id: string): Promise<SurveyResponse> {
    try {
      const response = await api.get<SurveyResponse>(`/surveys/${id}`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch survey');
    }
  }

  // Update existing survey
  async updateSurvey(id: string, surveyData: UpdateSurveyRequest): Promise<SurveyResponse> {
    try {
      const response = await api.put<SurveyResponse>(`/surveys/${id}`, surveyData);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to update survey');
    }
  }

  // Delete survey
  async deleteSurvey(id: string): Promise<{ message: string }> {
    try {
      const response = await api.delete<{ message: string }>(`/surveys/${id}`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to delete survey');
    }
  }

  // Publish survey (change status to active)
  async publishSurvey(id: string): Promise<SurveyResponse> {
    try {
      const response = await api.post<SurveyResponse>(`/surveys/${id}/publish`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to publish survey');
    }
  }

  // Get survey statistics
  async getSurveyStats(id: string): Promise<{ message: string; data: SurveyStats }> {
    try {
      const response = await api.get<{ message: string; data: SurveyStats }>(`/surveys/${id}/stats`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to fetch survey statistics');
    }
  }

  // Clone survey
  async cloneSurvey(id: string, newTitle?: string): Promise<SurveyResponse> {
    try {
      const originalSurvey = await this.getSurvey(id);
      const clonedData: CreateSurveyRequest = {
        title: newTitle || `${originalSurvey.data.title} (Copy)`,
        description: originalSurvey.data.description,
        questions: originalSurvey.data.questions,
        settings: originalSurvey.data.settings,
        isTemplate: false
      };
      
      return await this.createSurvey(clonedData);
    } catch (error: any) {
      throw this.handleError(error, 'Failed to clone survey');
    }
  }

  // Get public survey (no auth required)
  async getPublicSurvey(slug: string): Promise<{
    message: string;
    data: Pick<Survey, 'id' | 'title' | 'description' | 'questions' | 'settings'>;
  }> {
    try {
      console.log('🌐 Fetching public survey (no auth):', slug);
      const response = await publicAPI.get(`/surveys/public/${slug}`); // ✅ publicAPI
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Survey not found or not published');
    }
  }

  async submitResponse(slug: string, answers: any, metadata?: any): Promise<{
    message: string;
    data: { id: string };
  }> {
    try {
      console.log('📤 Submitting response (no auth):', slug);
      const response = await publicAPI.post(`/surveys/public/${slug}/responses`, { // ✅ publicAPI
        answers,
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: Date.now(),
          ...metadata
        }
      });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to submit response');
    }
  }
  // Upload file for survey
  async uploadFile(file: File, organizationId: string): Promise<{
    success: boolean;
    fileUrl: string;
    message: string;
  }> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('organizationId', organizationId);

      const response = await api.post<{
        success: boolean;
        fileUrl: string;
        message: string;
      }>('/surveys/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error: any) {
      throw this.handleError(error, 'Failed to upload file');
    }
  }

  // Auto-save survey (debounced save)
  async autoSave(id: string, surveyData: Partial<UpdateSurveyRequest>): Promise<void> {
    try {
      // Silent save without user notification
      await api.put(`/surveys/${id}`, surveyData);
    } catch (error: any) {
      // Log error but don't throw (auto-save should be silent)
      console.warn('Auto-save failed:', error);
    }
  }

  // ✅ Enhanced error handling
  private handleError(error: any, defaultMessage: string): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
      // Validation errors
      if (data.errors && Array.isArray(data.errors)) {
        return new Error(data.errors.join(', '));
      }
      
      // Single error message
      if (data.message) {
        return new Error(data.message);
      }
      
      // Prisma/Database errors
      if (data.error && typeof data.error === 'string') {
        return new Error(data.error);
      }
    }
    
    // HTTP status codes
    if (error.response?.status) {
      switch (error.response.status) {
        case 400:
          return new Error('Invalid request. Please check your data.');
        case 401:
          return new Error('You are not authorized to perform this action.');
        case 403:
          return new Error('Access denied. Insufficient permissions.');
        case 404:
          return new Error('Survey not found.');
        case 409:
          return new Error('Conflict. Survey name already exists.');
        case 429:
          return new Error('Too many requests. Please try again later.');
        case 500:
          return new Error('Server error. Please try again later.');
        default:
          return new Error(defaultMessage);
      }
    }
    
    // Network errors
    if (error.code === 'NETWORK_ERROR') {
      return new Error('Network error. Please check your connection.');
    }
    
    // Timeout errors
    if (error.code === 'ECONNABORTED') {
      return new Error('Request timeout. Please try again.');
    }
    
    return new Error(defaultMessage);
  }
  
  async getSurveyResponses(surveyId: string): Promise<{ message: string; data: any[] }> {
  try {
    const response = await api.get<{ message: string; data: any[] }>(`/surveys/${surveyId}/responses`);
    return response.data;
  } catch (error: any) {
    throw this.handleError(error, 'Failed to fetch survey responses');
  }
}

// Export survey responses
async exportResponses(surveyId: string, format: 'csv' | 'json' = 'csv'): Promise<{ data: string }> {
  try {
    const response = await api.get<{ data: string }>(`/surveys/${surveyId}/responses/export?format=${format}`);
    return response.data;
  } catch (error: any) {
    throw this.handleError(error, 'Failed to export responses');
  }
}
}

export default new SurveyAPIService();
