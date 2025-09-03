// File: src/pages/public/PublicSurveyPage.tsx - COMPLETE NESTED STRUCTURE FIX
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  HomeIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Model } from 'survey-core';
import 'survey-core/survey-core.css';
import { Survey } from 'survey-react-ui';
import surveyAPI from '../../api/surveyAPI';

const ezSurveyBlueTheme = {
  "themeName": "ez-survey-blue",
  "colorPalette": "light",
  "isPanelless": false,
  "cssVariables": {
    "--sjs-general-backcolor": "rgba(248, 250, 252, 1)",
    "--sjs-primary-backcolor": "rgba(59, 130, 246, 1)",
    "--sjs-primary-forecolor": "rgba(255, 255, 255, 1)",
    "--sjs-special-red": "rgba(59, 130, 246, 1)",
    "--sjs-special-green": "rgba(59, 130, 246, 1)",
    "--sjs-special-blue": "rgba(59, 130, 246, 1)",
    "--sjs-progressbar-color": "rgba(59, 130, 246, 1)",
    "--sjs-editor-activebordercolor": "rgba(59, 130, 246, 1)",
    "--sjs-choice-item-selection-color": "rgba(59, 130, 246, 1)"
  }
};

const PublicSurveyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [surveyData, setSurveyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadSurvey = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Loading public survey:', slug);
      
      const response = await surveyAPI.getPublicSurvey(slug!);
      const data = response.data;
      console.log('✅ Public survey loaded:', data);
      
      setSurveyData(data);
      
    } catch (err: any) {
      console.error('❌ Error loading public survey:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (sender: Model) => {
    try {
      setSubmitting(true);
      
      const answers = sender.data;
      console.log('🔄 Submitting public response:', answers);
      
      await surveyAPI.submitResponse(slug!, answers, {
        userAgent: navigator.userAgent,
        timestamp: Date.now(),
        theme: 'ez-survey-blue'
      });
      
      console.log('✅ Public response submitted successfully');
      showNotification('Response submitted successfully! 🎉', 'success');
      setSubmitted(true);
      
    } catch (error: any) {
      console.error('❌ Error submitting public response:', error);
      showNotification(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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

  useEffect(() => {
    if (slug) {
      loadSurvey();
    }
  }, [slug]);

  // ✅ LOADING STATE
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-md">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Survey</h2>
          <p className="text-gray-600">Preparing your survey experience...</p>
        </div>
      </div>
    );
  }

  // ✅ ERROR STATE
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-md">
          <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Survey Unavailable</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={loadSurvey}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ✅ SUCCESS STATE
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-md">
          <div className="bg-green-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Thank You! 🎉</h1>
          <p className="text-gray-600 mb-6">Your response has been submitted successfully.</p>
          <button
            onClick={() => navigator.clipboard.writeText(window.location.href)}
            className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ShareIcon className="h-4 w-4 mr-2" />
            Share This Survey
          </button>
        </div>
      </div>
    );
  }

  if (!surveyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8">
          <p className="text-gray-600">No survey data available</p>
        </div>
      </div>
    );
  }

  // ✅ ENHANCED SURVEY JSON EXTRACTION WITH NESTED STRUCTURE SUPPORT
  let surveyJson;

  try {
    console.log('🔍 Raw survey data structure:', JSON.stringify(surveyData, null, 2));
    
    // ✅ TRY ALL POSSIBLE EXTRACTION PATHS INCLUDING NESTED
    if (surveyData.questions?.questions?.pages) {
      // ✅ NESTED STRUCTURE: questions.questions.pages (YOUR DB STRUCTURE)
      surveyJson = surveyData.questions.questions;
      console.log('✅ Using nested questions.questions path');
    }
    else if (surveyData.data?.questions?.questions?.pages) {
      // ✅ API WRAPPER: data.questions.questions.pages
      surveyJson = surveyData.data.questions.questions;
      console.log('✅ Using data.questions.questions path');
    }
    else if (surveyData.questions?.pages) {
      // ✅ DIRECT STRUCTURE: questions.pages
      surveyJson = surveyData.questions;
      console.log('✅ Using questions path');
    }
    else if (surveyData.data?.questions?.pages) {
      // ✅ API WRAPPER: data.questions.pages
      surveyJson = surveyData.data.questions;
      console.log('✅ Using data.questions path');
    }
    else if (surveyData.pages) {
      // ✅ ROOT LEVEL: pages directly
      surveyJson = surveyData;
      console.log('✅ Using root level pages');
    }
    else {
      // ✅ RECURSIVE SEARCH AS FALLBACK
      const findPages = (obj: any, path: string = ''): any => {
        if (obj && typeof obj === 'object') {
          if (obj.pages && Array.isArray(obj.pages)) {
            console.log(`✅ Found pages at path: ${path}`);
            return obj;
          }
          for (const key in obj) {
            const result = findPages(obj[key], path ? `${path}.${key}` : key);
            if (result) return result;
          }
        }
        return null;
      };
      
      surveyJson = findPages(surveyData);
      if (!surveyJson) {
        throw new Error('No pages found in survey data');
      }
    }
    
    // ✅ VALIDATE SURVEY STRUCTURE
    if (!surveyJson || !surveyJson.pages || !Array.isArray(surveyJson.pages)) {
      throw new Error('Invalid survey structure - missing pages array');
    }
    
    console.log('✅ Final survey JSON:', {
      title: surveyJson.title,
      pageCount: surveyJson.pages.length,
      hasPages: !!surveyJson.pages,
      firstPageElements: surveyJson.pages[0]?.elements?.length || 0
    });
    
  } catch (structureError) {
    console.error('❌ Survey structure error:', structureError);
    console.error('❌ Raw survey data for debugging:', surveyData);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-lg">
          <ExclamationTriangleIcon className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Survey Structure Error</h1>
          <p className="text-gray-600 mb-4">Unable to parse survey data structure.</p>
          
          {/* ✅ DEBUG INFO FOR DEVELOPMENT */}
          <details className="text-left mt-4 p-4 bg-gray-100 rounded text-xs max-h-64 overflow-auto">
            <summary className="font-medium cursor-pointer mb-2">🔍 Debug Survey Data</summary>
            <pre className="whitespace-pre-wrap">
              {JSON.stringify(surveyData, null, 2)}
            </pre>
          </details>
          
          <div className="mt-6 space-y-3">
            <button
              onClick={loadSurvey}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              🔄 Retry Loading
            </button>
            <a 
              href="/"
              className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <HomeIcon className="h-4 w-4 mr-2" />
              Go to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ✅ PRODUCTION FIX - FORCE NAVIGATION BUTTONS FOR ALL SURVEYS
  const fixedSurveyJson = {
    ...surveyJson,
    // ✅ FORCE ENABLE NAVIGATION - OVERRIDE DATABASE SETTINGS
    showNavigationButtons: true,
    showPrevButton: true,
    showCompleteButton: true,
    goNextPageAutomatic: false,
    showCompletedPage: true,
    completeText: "Submit Survey",
    showProgressBar: "top",
    progressBarType: surveyJson.pages?.length > 1 ? "pages" : "questions",
    checkErrorsMode: "onNextPage",
    widthMode: "responsive",
    fitToContainer: true,
    questionsOnPageMode: surveyJson.pages?.length > 1 ? "questionPerPage" : "singlePage"
  };

  console.log('🔧 Fixed survey configuration:', {
    showNavigationButtons: fixedSurveyJson.showNavigationButtons,
    showCompleteButton: fixedSurveyJson.showCompleteButton,
    questionsOnPageMode: fixedSurveyJson.questionsOnPageMode,
    pageCount: fixedSurveyJson.pages?.length
  });

  // ✅ CREATE SURVEY MODEL
  const survey = new Model(fixedSurveyJson);
  survey.applyTheme(ezSurveyBlueTheme);
  survey.onComplete.add(handleComplete);

  // ✅ FORCE NAVIGATION BUTTONS
  survey.showNavigationButtons = true;
  survey.showCompleteButton = true;

  // ✅ DEBUG NAVIGATION
  survey.onCurrentPageChanged.add((sender) => {
    console.log('📄 Navigation state:', {
      currentPage: sender.currentPageNo + 1,
      totalPages: sender.pageCount,
      isLastPage: sender.isLastPage,
      showCompleteButton: sender.showCompleteButton
    });
    
    if (sender.isLastPage) {
      sender.showCompleteButton = true;
      console.log('🔧 Forced complete button on last page');
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Survey Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {surveyData.title || fixedSurveyJson.title || 'Survey'}
            </h1>
            {(surveyData.description || fixedSurveyJson.description) && (
              <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
                {surveyData.description || fixedSurveyJson.description}
              </p>
            )}
            <p className="text-sm text-blue-600 font-medium">No login required - Anonymous survey</p>
          </div>
        </div>
      </div>

      {/* Survey Container */}
      <div className="py-8 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            {submitting && (
              <div className="bg-blue-50 border-b border-blue-200 px-6 py-4">
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-3"></div>
                  <span className="text-blue-800 font-medium">Submitting your response...</span>
                </div>
              </div>
            )}
            
            <div className="p-6">
              <Survey model={survey} />
            </div>
          </div>
        </div>
      </div>

      {/* ✅ PRODUCTION CSS - FORCE COMPLETE BUTTON */}
      <style  >{`
  /* Remove min-h-screen and height restrictions that block scroll */
  .sv_main {
    /* Remove any height: 100vh or min-height: 100vh */
    height: auto !important;
    min-height: auto !important;
    overflow: visible !important;
  }
  
  /* Navigation buttons styling - NO HEIGHT RESTRICTIONS */
  .sv_main .sv-action-bar {
    display: flex !important;
    justify-content: space-between !important;
    align-items: center !important;
    margin-top: 24px !important;
    padding: 16px 0 !important;
    border-top: 1px solid #E5E7EB !important;
    /* Remove any height restrictions */
  }
  
  /* Force complete button visibility */
  .sv_main .sv-action-bar .sv-btn,
  .sv_main .sv-action-bar button,
  .sv_main .sv-action-bar input[type="button"] {
    display: inline-block !important;
    visibility: visible !important;
    opacity: 1 !important;
  }
  
  /* Complete button styling */
  .sv_main .sv-action-bar .sv-btn[title*="Complete"],
  .sv_main .sv-action-bar button[title*="Complete"],
  .sv_main .sv-action-bar input[value*="Complete"],
  .sv_main .sv-action-bar input[value*="Submit"] {
    background-color: #3B82F6 !important;
    color: white !important;
    border: none !important;
    padding: 12px 24px !important;
    border-radius: 8px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    min-width: 120px !important;
  }
  
  /* Complete button hover */
  .sv_main .sv-action-bar .sv-btn[title*="Complete"]:hover,
  .sv_main .sv-action-bar button[title*="Complete"]:hover,
  .sv_main .sv-action-bar input[value*="Complete"]:hover,
  .sv_main .sv-action-bar input[value*="Submit"]:hover {
    background-color: #2563EB !important;
    transform: translateY(-1px) !important;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4) !important;
  }
  
  /* ✅ ENSURE SCROLLING WORKS */
  body, html {
    overflow-y: auto !important;
    height: auto !important;
  }
  
  /* Survey container should allow scroll */
  .sv_main .sv_container {
    max-height: none !important;
    overflow: visible !important;
  }
`}</style>
    </div>
  );
};

export default PublicSurveyPage;
