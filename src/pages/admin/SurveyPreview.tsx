// File: src/components/survey/SurveyPreview.tsx - COMPLETE ENHANCED VERSION
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Survey } from 'survey-react-ui';
import { Model } from 'survey-core';
import { 
  ArrowLeftIcon, 
  EyeIcon, 
  ShareIcon, 
  PlayIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import 'survey-core/survey-core.css';
import surveyAPI from '../../api/surveyAPI';

interface SurveyData {
  id: string;
  title: string;
  description?: string;
  questions: any;
  status: 'draft' | 'active' | 'closed';
  createdAt: string;
  updatedAt: string;
  slug?: string;
  organization?: {
    name: string;
    logoUrl?: string;
  };
  creator?: {
    firstName: string;
    lastName: string;
  };
}

 const ezSurveyBlueTheme = {
  "themeName": "ez-survey-blue",
  "colorPalette": "light",
  "isPanelless": false,
  "backgroundImage": "",
  "backgroundOpacity": 1,
  "cssVariables": {
    // ✅ PRIMARY COLORS - Blue Brand
    "--sjs-general-backcolor": "rgba(248, 250, 252, 1)", // Light gray-blue bg
    "--sjs-general-backcolor-dark": "rgba(59, 130, 246, 1)", // Blue primary
    "--sjs-general-backcolor-dim": "rgba(226, 232, 240, 1)", // Light blue-gray
    
    // ✅ ACCENT & PRIMARY COLORS
    "--sjs-primary-backcolor": "rgba(59, 130, 246, 1)", // Blue 500
    "--sjs-primary-forecolor": "rgba(255, 255, 255, 1)", // White text
    "--sjs-primary-backcolor-light": "rgba(147, 197, 253, 1)", // Blue 300
    "--sjs-primary-backcolor-dark": "rgba(37, 99, 235, 1)", // Blue 600
    
    // ✅ SPECIAL BLUE VARIANTS
    "--sjs-special-blue": "rgba(37, 99, 235, 1)", // Custom blue
    "--sjs-special-blue-light": "rgba(37, 99, 235, 0.1)", // Light blue overlay
    "--sjs-special-blue-forecolor": "rgba(255, 255, 255, 1)", // White on blue
    
    // ✅ SECONDARY COLORS
    "--sjs-secondary-backcolor": "rgba(99, 102, 241, 1)", // Indigo
    "--sjs-secondary-forecolor": "rgba(255, 255, 255, 1)",
    
    // ✅ BACKGROUND VARIATIONS
    "--sjs-editorpanel-backcolor": "rgba(219, 234, 254, 0.3)", // Very light blue
    "--sjs-editorpanel-hovercolor": "rgba(191, 219, 254, 0.5)", // Light blue hover
    
    // ✅ SURVEY ELEMENTS
    "--sjs-header-backcolor": "rgba(59, 130, 246, 1)", // Blue header
    "--sjs-header-forecolor": "rgba(255, 255, 255, 1)", // White header text
    
    // ✅ QUESTION STYLING
    "--sjs-question-title-color": "rgba(30, 41, 59, 1)", // Dark slate for titles
    "--sjs-question-description-color": "rgba(71, 85, 105, 1)", // Medium slate
    
    // ✅ INPUT FIELDS
    "--sjs-editor-backcolor": "rgba(255, 255, 255, 1)", // White inputs
    "--sjs-editor-bordercolor": "rgba(203, 213, 225, 1)", // Light border
    "--sjs-editor-activebordercolor": "rgba(59, 130, 246, 1)", // Blue active border
    
    // ✅ BUTTONS
    "--sjs-general-dim-forecolor": "rgba(71, 85, 105, 1)", // Button text
    "--sjs-general-dim-forecolor-light": "rgba(148, 163, 184, 1)", // Light button text
    
    // ✅ PROGRESS BAR
    "--sjs-progressbar-color": "rgba(59, 130, 246, 1)", // Blue progress
    
    // ✅ LAYOUT & SPACING
    "--sjs-base-unit": "8px",
    "--sjs-corner-radius": "8px",
    "--sjs-shadow-small": "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
    "--sjs-shadow-medium": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    
    // ✅ CHOICE ITEMS (Radio/Checkbox)
    "--sjs-choice-item-selection-color": "rgba(59, 130, 246, 1)",
    "--sjs-choice-item-hover-color": "rgba(219, 234, 254, 1)",
    
    // ✅ RATING STARS
    "--sjs-rating-item-color": "rgba(251, 191, 36, 1)", // Yellow stars
    "--sjs-rating-item-hovercolor": "rgba(245, 158, 11, 1)",
    
    // ✅ MATRIX STYLING
    "--sjs-matrix-cell-selected": "rgba(59, 130, 246, 0.1)",
    "--sjs-matrix-cell-hover": "rgba(59, 130, 246, 0.05)"
  }
};

const SurveyPreview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [surveyData, setSurveyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadSurvey();
    }
  }, [id]);

  const loadSurvey = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Loading survey for preview:', id);
      
      const response = await surveyAPI.getSurvey(id!);
      setSurveyData(response.data);
      
      console.log('✅ Survey loaded for preview:', response.data.title);
      
    } catch (error: any) {
      console.error('❌ Error loading survey for preview:', error);
      setError(error.message || 'Failed to load survey');
    } finally {
      setLoading(false);
    }
  };

  // ✅ CUSTOM NOTIFICATION FUNCTION
  const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
    const colors = {
      success: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      error: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      info: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
    };
    
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 16px 20px;
      border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 350px; font-weight: 500;
      transform: translateX(400px); transition: transform 0.3s ease-in-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      notification.style.transform = 'translateX(400px)';
      setTimeout(() => notification.parentNode?.removeChild(notification), 300);
    }, 4000);
  };

  // ✅ SHARE SURVEY FUNCTION
  const handleShareSurvey = () => {
    if (surveyData?.slug) {
      const shareUrl = `${window.location.origin}/s/${surveyData.slug}`;
      navigator.clipboard.writeText(shareUrl);
      showNotification('Survey link copied to clipboard! 📋', 'success');
    }
  };

  // ✅ PREVIEW AS RESPONDENT
  const handlePreviewAsRespondent = () => {
    if (surveyData?.slug) {
      window.open(`/s/${surveyData.slug}`, '_blank');
    }
  };

  // ✅ ENHANCED LOADING STATE
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/admin/surveys')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Back to Surveys
            </button>
            <div className="h-6 border-l border-gray-300"></div>
            <h1 className="text-xl font-semibold text-gray-900">Loading Preview...</h1>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="relative mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200"></div>
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0"></div>
            </div>
            <p className="text-blue-600 font-medium">Loading survey preview...</p>
            <p className="text-blue-500 text-sm mt-1">Preparing your survey with custom theme</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ ENHANCED ERROR STATE
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/admin/surveys')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Back to Surveys
            </button>
            <div className="h-6 border-l border-gray-300"></div>
            <h1 className="text-xl font-semibold text-gray-900">Preview Error</h1>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-96">
          <div className="text-center bg-red-50 border border-red-200 rounded-xl p-8 max-w-md">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-800 mb-2">Preview Not Available</h2>
            <p className="text-red-600 text-sm mb-4">{error}</p>
            <div className="space-x-3">
              <button
                onClick={loadSurvey}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Retry
              </button>
              <button
                onClick={() => navigate('/admin/surveys')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!surveyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/admin/surveys')}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 mr-2" />
              Back to Surveys
            </button>
            <div className="h-6 border-l border-gray-300"></div>
            <h1 className="text-xl font-semibold text-gray-900">Survey Not Found</h1>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-96">
          <div className="text-center bg-gray-50 border border-gray-200 rounded-xl p-8">
            <div className="text-gray-400 text-6xl mb-4">📝</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Survey Not Found</h2>
            <p className="text-gray-600">The survey you're looking for doesn't exist or has been removed.</p>
            <button
              onClick={() => navigate('/admin/surveys')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Surveys
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ CREATE SURVEY MODEL WITH BLUE THEME
  const surveyJson = surveyData.questions?.questions || surveyData.questions;
  const survey = new Model(surveyJson);
  
  // ✅ APPLY BLUE THEME
  survey.applyTheme(ezSurveyBlueTheme);
  
  // ✅ ENHANCED SURVEY CONFIGURATION
  survey.title = surveyData.title;
  survey.description = surveyData.description || '';
  survey.logo = surveyData.organization?.logoUrl || '';
  survey.showProgressBar = 'bottom';
  survey.showQuestionNumbers = 'on';
  survey.mode = 'display'; // Preview mode - no submission

  // ✅ STATUS BADGE COMPONENT
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { color: 'bg-yellow-100 text-yellow-800', icon: ClockIcon, text: 'Draft' },
      active: { color: 'bg-green-100 text-green-800', icon: PlayIcon, text: 'Active' },
      closed: { color: 'bg-gray-100 text-gray-800', icon: ExclamationTriangleIcon, text: 'Closed' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.text}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* ✅ ENHANCED HEADER */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/admin/surveys')}
                className="flex items-center text-gray-600 hover:text-blue-600 transition-colors group"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to Surveys
              </button>
              <div className="h-6 border-l border-gray-300"></div>
              <div className="flex items-center space-x-3">
                <EyeIcon className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-semibold text-gray-900">Preview: {surveyData.title}</h1>
                {getStatusBadge(surveyData.status)}
              </div>
            </div>
            
            {/* ✅ ACTION BUTTONS */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePreviewAsRespondent}
                className="flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <PlayIcon className="h-4 w-4 mr-2" />
                Open as Respondent
              </button>
              
              {surveyData.status === 'active' && (
                <button
                  onClick={handleShareSurvey}
                  className="flex items-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <ShareIcon className="h-4 w-4 mr-2" />
                  Share Link
                </button>
              )}
            </div>
          </div>
          
          {/* ✅ SURVEY METADATA */}
          <div className="mt-4 flex items-center space-x-6 text-sm text-gray-500">
            {surveyData.organization && (
              <span>Organization: {surveyData.organization.name}</span>
            )}
            {surveyData.creator && (
              <span>Created by: {surveyData.creator.firstName} {surveyData.creator.lastName}</span>
            )}
            <span>Last updated: {new Date(surveyData.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* ✅ PREVIEW NOTICE */}
      <div className="px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <EyeIcon className="h-5 w-5 text-blue-600 mr-3" />
              <div>
                <p className="text-blue-800 font-medium">Preview Mode</p>
                <p className="text-blue-600 text-sm">
                  This is how your survey will appear to respondents. Responses are not saved in preview mode.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ SURVEY PREVIEW WITH BLUE THEME */}
      <div className="px-6 pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <Survey model={survey} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurveyPreview;
