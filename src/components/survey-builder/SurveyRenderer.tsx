// File: src/components/survey/SurveyRenderer.tsx - ENHANCED WITH BLUE THEME
'use client'

import React, { useEffect, useState } from 'react';
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { useAuth } from '../../context/AuthContext';
import 'survey-core/survey-core.css';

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
// Import survey styles

interface SurveyRendererProps {
  surveyId: string;
  preview?: boolean;
  onComplete?: (result: any) => void;
  demoMode?: boolean;
  demoSurveyData?: any;
}

interface SurveyData {
  title: string;
  description: string;
  surveyJson: any;
  organizationId: string;
  organization?: {
    logoUrl?: string;
  };
}

const SurveyRenderer: React.FC<SurveyRendererProps> = ({ 
  surveyId, 
  preview = false, 
  onComplete,
  demoMode = false,
  demoSurveyData
}) => {
  const authContext = useAuth();
  const { user, token } = authContext || { user: null, token: null };
  const [survey, setSurvey] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ ENHANCED DEMO SURVEY with Blue Theme
  const defaultDemoSurvey = {
    title: 'Demo Survey - Customer Satisfaction',
    description: 'Help us improve our services with our branded survey experience',
    surveyJson: {
      title: 'Demo Survey - Customer Satisfaction',
      description: 'Help us improve our services',
      completedHtml: `
        <div style="text-align: center; padding: 2rem;">
          <h3 style="color: #3B82F6; margin-bottom: 1rem;">🎉 Thank You!</h3>
          <p style="color: #475569;">Your feedback has been successfully submitted.</p>
          <p style="color: #64748B; font-size: 0.875rem;">We appreciate your time and insights.</p>
        </div>
      `,
      showProgressBar: 'bottom',
      progressBarType: 'questions',
      showQuestionNumbers: 'on',
      pages: [{
        name: 'page1',
        title: 'Your Experience',
        elements: [
          {
            type: 'radiogroup',
            name: 'satisfaction',
            title: 'How satisfied are you with our service?',
            description: 'Please select the option that best describes your experience',
            choices: [
              { value: 5, text: '😊 Very Satisfied' },
              { value: 4, text: '🙂 Satisfied' },
              { value: 3, text: '😐 Neutral' },
              { value: 2, text: '🙁 Dissatisfied' },
              { value: 1, text: '😞 Very Dissatisfied' }
            ],
            isRequired: true
          },
          {
            type: 'rating',
            name: 'likelihood',
            title: 'How likely are you to recommend us to a friend?',
            rateMin: 0,
            rateMax: 10,
            minRateDescription: 'Not likely',
            maxRateDescription: 'Very likely'
          },
          {
            type: 'comment',
            name: 'feedback',
            title: 'Please share any additional feedback:',
            placeholder: 'Your detailed feedback helps us improve...',
            rows: 4
          }
        ]
      }]
    },
    organizationId: 'demo-org'
  };

  useEffect(() => {
    const loadSurvey = async () => {
      try {
        setLoading(true);
        
        let surveyData: SurveyData;
        
        if (demoMode) {
          surveyData = demoSurveyData || defaultDemoSurvey;
          await new Promise(resolve => setTimeout(resolve, 500));
        } else {
          const response = await fetch(`/api/surveys/${surveyId}`, {
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });

          if (!response.ok) {
            throw new Error('Failed to load survey');
          }

          surveyData = await response.json();
        }

        // ✅ CREATE SURVEY MODEL
        const surveyModel = new Model(surveyData.surveyJson);

        // ✅ APPLY BLUE THEME
        surveyModel.applyTheme(ezSurveyBlueTheme);

        // ✅ ENHANCED BRANDING
        surveyModel.logo = surveyData.organization?.logoUrl ?? '';
        surveyModel.title = surveyData.title;
        surveyModel.description = surveyData.description;
        
        // ✅ CUSTOM SURVEY SETTINGS
        surveyModel.showProgressBar = 'bottom';
        surveyModel.progressBarType = 'questions';
        surveyModel.showQuestionNumbers = 'on';
        surveyModel.questionsOnPageMode = 'singlePage';
        
        // ✅ CUSTOM COMPLETION PAGE
        if (!surveyModel.completedHtml) {
          surveyModel.completedHtml = `
            <div style="text-align: center; padding: 2rem; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); border-radius: 12px; color: white;">
              <h3 style="margin: 0 0 1rem 0; font-size: 1.5rem;">🎉 Thank You!</h3>
              <p style="margin: 0 0 0.5rem 0; opacity: 0.9;">Your response has been successfully recorded.</p>
              <p style="margin: 0; opacity: 0.7; font-size: 0.875rem;">We appreciate your valuable feedback.</p>
            </div>
          `;
        }

        // ✅ COMPLETION HANDLER
        if (!preview) {
          surveyModel.onComplete.add(async (result) => {
            try {
              const responseData = {
                surveyId: surveyId,
                answers: result.data,
                organizationId: surveyData.organizationId,
                completedAt: new Date().toISOString(),
                demoMode: demoMode,
                metadata: {
                  userAgent: navigator.userAgent,
                  timestamp: Date.now(),
                  surveyVersion: '1.0',
                  theme: 'ez-survey-blue'
                }
              };

              if (demoMode) {
                console.log('🎯 Demo Mode - Response Data:', responseData);
                showCustomNotification('Demo completed successfully! 🎉', 'success');
                onComplete?.(result);
                return;
              }

              // Real API call
              const saveResponse = await fetch('/api/responses', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token && { 'Authorization': `Bearer ${token}` })
                },
                body: JSON.stringify(responseData)
              });

              if (saveResponse.ok) {
                showCustomNotification('Response saved successfully! 🎉', 'success');
                onComplete?.(result);
              } else {
                throw new Error('Failed to save response');
              }
            } catch (error) {
              console.error('Response save error:', error);
              if (demoMode) {
                onComplete?.(result);
              } else {
                showCustomNotification('Failed to save response. Please try again.', 'error');
              }
            }
          });
        }

        setSurvey(surveyModel);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to load survey');
      } finally {
        setLoading(false);
      }
    };

    if (surveyId || demoMode) {
      loadSurvey();
    }
  }, [surveyId, token, preview, onComplete, user, demoMode, demoSurveyData]);

  // ✅ CUSTOM NOTIFICATION FUNCTION
  const showCustomNotification = (message: string, type: 'success' | 'error' | 'info') => {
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

  // ✅ ENHANCED LOADING STATE
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent absolute top-0"></div>
          </div>
          <p className="mt-4 text-blue-600 font-medium">Loading your survey...</p>
          {demoMode && <p className="text-sm text-blue-500 mt-1">Demo Mode Active</p>}
        </div>
      </div>
    );
  }

  // ✅ ENHANCED ERROR STATE
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="text-red-600 text-4xl mb-4">⚠️</div>
          <h3 className="text-red-800 font-semibold mb-2">Survey Loading Error</h3>
          <p className="text-red-600 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Reload Survey
          </button>
        </div>
      </div>
    );
  }

  if (!survey) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center bg-gray-50 border border-gray-200 rounded-xl p-6">
          <div className="text-gray-400 text-4xl mb-4">📝</div>
          <p className="text-gray-600">Survey not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* ✅ ENHANCED DEMO MODE BANNER */}
      {demoMode && (
        <div className="mb-6 bg-gradient-to-r from-blue-500 to-indigo-600 border border-blue-300 rounded-xl p-4 text-white">
          <div className="flex items-center">
            <div className="text-2xl mr-3">🎯</div>
            <div>
              <p className="font-semibold">Demo Mode Active</p>
              <p className="text-blue-100 text-sm">This is a demonstration survey with our custom blue theme. Responses will not be saved permanently.</p>
            </div>
          </div>
        </div>
      )}
      
      {/* ✅ SURVEY WITH CUSTOM BLUE THEME */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <Survey model={survey} />
      </div>
    </div>
  );
};

export default SurveyRenderer;
