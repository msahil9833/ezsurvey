// File: src/components/survey-builder/SurveyBuilderContainer.tsx - COMPLETE WITH TEMPLATES
import {
  ArrowLeftIcon,
  CheckIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  PencilIcon,
  PlayIcon,
  ShareIcon,
  SparklesIcon,
  RectangleStackIcon
} from '@heroicons/react/24/outline';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import SurveyAPI, { Survey } from '../../api/surveyAPI';
import { useAuth } from '../../context/AuthContext';
import './survey-builder-override.css';
import SurveyCreatorWidget from './SurveyCreator';

// ✅ IMPORT TEMPLATES
import { getTemplateById, SurveyTemplate } from '../../data/templates';

interface SurveyBuilderContainerProps {}

// ✅ ENHANCED BLUE THEME - NO GREEN COLORS ANYWHERE
export const ezSurveyBlueTheme = {
  "themeName": "ez-survey-blue",
  "colorPalette": "light",
  "isPanelless": false,
  "cssVariables": {
    // ✅ PRIMARY COLORS - ALL BLUE
    "--sjs-general-backcolor": "rgba(248, 250, 252, 1)",
    "--sjs-general-backcolor-dark": "rgba(59, 130, 246, 1)",
    "--sjs-primary-backcolor": "rgba(59, 130, 246, 1)",
    "--sjs-primary-forecolor": "rgba(255, 255, 255, 1)",
    
    // ✅ FORCE OVERRIDE ALL COLOR VARIANTS TO BLUE
    "--sjs-special-red": "rgba(59, 130, 246, 1)",
    "--sjs-special-green": "rgba(59, 130, 246, 1)", 
    "--sjs-special-blue": "rgba(59, 130, 246, 1)",
    "--sjs-secondary-backcolor": "rgba(99, 102, 241, 1)",
    "--sjs-header-backcolor": "rgba(59, 130, 246, 1)",
    "--sjs-header-forecolor": "rgba(255, 255, 255, 1)",
    
    // ✅ PROGRESS AND INTERACTION COLORS
    "--sjs-progressbar-color": "rgba(59, 130, 246, 1)",
    "--sjs-choice-item-selection-color": "rgba(59, 130, 246, 1)",
    "--sjs-editor-activebordercolor": "rgba(59, 130, 246, 1)",
    
    // ✅ OVERRIDE ALL POSSIBLE GREEN/SUCCESS VARIANTS
    "--success-color": "rgba(59, 130, 246, 1)",
    "--valid-color": "rgba(59, 130, 246, 1)",
    "--complete-color": "rgba(59, 130, 246, 1)",
    "--active-color": "rgba(59, 130, 246, 1)",
    "--sjs-border-default": "rgba(59, 130, 246, 0.2)",
    "--sjs-border-inside": "rgba(59, 130, 246, 0.16)",
    
    // ✅ BUTTON AND FORM CONTROLS
    "--sjs-primary-background": "rgba(59, 130, 246, 1)",
    "--sjs-primary-background-10": "rgba(59, 130, 246, 0.1)",
    "--sjs-primary-background-25": "rgba(59, 130, 246, 0.25)",
    "--sjs-primary-background-45": "rgba(59, 130, 246, 0.45)",
    
    // ✅ ADDITIONAL OVERRIDES FOR STUBBORN GREEN COLORS
    "--sv-color-primary": "rgba(59, 130, 246, 1)",
    "--sv-color-primary-light": "rgba(147, 197, 253, 1)",
    "--sv-color-primary-dark": "rgba(29, 78, 216, 1)"
  }
};

const SurveyBuilderContainer: React.FC<SurveyBuilderContainerProps> = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // ✅ ENHANCED STATE MANAGEMENT WITH TEMPLATE SUPPORT
  const [currentMode, setCurrentMode] = useState<'edit' | 'preview'>('edit');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  
  // ✅ TEMPLATE STATE
  const [loadedTemplate, setLoadedTemplate] = useState<SurveyTemplate | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);

  const demoMode = !user;
  const isEditing = Boolean(id && id !== 'new');

  // ✅ TEMPLATE LOADING ON MOUNT
  useEffect(() => {
    const templateId = searchParams.get('template');
    if (templateId) {
      loadTemplate(templateId);
    }
  }, [searchParams]);

  // ✅ LOAD TEMPLATE FUNCTION
  const loadTemplate = async (templateId: string) => {
    try {
      setTemplateLoading(true);
      console.log('🔄 Loading template:', templateId);
      
      const template = getTemplateById(templateId);
      if (template) {
        setLoadedTemplate(template);
        showNotification(`✅ Template "${template.name}" loaded successfully!`, 'success');
        console.log('✅ Template loaded:', template.name);
      } else {
        showNotification('❌ Template not found', 'error');
        console.error('❌ Template not found:', templateId);
      }
    } catch (error) {
      console.error('❌ Error loading template:', error);
      showNotification('Failed to load template', 'error');
    } finally {
      setTemplateLoading(false);
    }
  };

  // ✅ LOAD EXISTING SURVEY
  useEffect(() => {
    if (isEditing && !demoMode) {
      loadSurvey();
    }
  }, [id, isEditing, demoMode]);

  const loadSurvey = async () => {
    try {
      setIsLoading(true);
      setError(null);
      console.log('🔄 Loading survey for editing:', id);
      
      const response = await SurveyAPI.getSurvey(id!);
      setSurvey(response.data);
      setShareUrl(generateShareUrl(response.data.slug));
      
      console.log('✅ Survey loaded successfully');
    } catch (err: any) {
      console.error('❌ Error loading survey:', err);
      setError('Failed to load survey. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ ENHANCED SAVE HANDLER WITH BLUE THEME + TEMPLATE SUPPORT
  const handleSave = useCallback(async (surveyData: any) => {
    if (demoMode) {
      showNotification('Demo Mode: Survey saved locally with blue theme! Sign up to save permanently.', 'info');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      
      console.log('🔄 Saving survey with blue theme...');

      // ✅ PREPARE PAYLOAD WITH TEMPLATE INFO
      const payload = {
        title: surveyData.title || loadedTemplate?.name || 'Untitled Survey',
        description: surveyData.description || loadedTemplate?.description || '',
        questions: surveyData,
        settings: {
          theme: 'ez-survey-blue',
          customTheme: ezSurveyBlueTheme,
          showProgressBar: surveyData.showProgressBar || 'bottom',
          showQuestionNumbers: surveyData.showQuestionNumbers || 'on',
          questionsOnPageMode: surveyData.questionsOnPageMode || 'singlePage',
          progressBarType: surveyData.progressBarType || 'questions',
          // ✅ TEMPLATE METADATA
          templateId: loadedTemplate?.id || null,
          templateName: loadedTemplate?.name || null,
          createdFromTemplate: Boolean(loadedTemplate)
        }
      };

      let result;
      if (isEditing) {
        result = await SurveyAPI.updateSurvey(id!, payload);
        showNotification('Survey updated successfully! 🎉', 'success');
      } else {
        result = await SurveyAPI.createSurvey(payload);
        showNotification(`Survey created successfully${loadedTemplate ? ' from template' : ''}! 🎉`, 'success');
        navigate(`/admin/surveys/${result.data.id}/edit`, { replace: true });
      }

      setSurvey(result.data);
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      setShareUrl(generateShareUrl(result.data.slug));
      
      console.log('✅ Survey saved with blue theme');

    } catch (err: any) {
      const errorMessage = err.message || 'Failed to save survey. Please try again.';
      setError(errorMessage);
      showNotification(errorMessage, 'error');
      console.error('❌ Error saving survey:', err);
    } finally {
      setIsSaving(false);
    }
  }, [demoMode, isEditing, id, navigate, loadedTemplate]);

  // ✅ AUTO-SAVE FUNCTIONALITY WITH BLUE THEME
  const handleAutoSave = useCallback(async (surveyData: any) => {
    if (demoMode || !isEditing || isSaving) return;
    
    try {
      console.log('🔄 Auto-saving survey...');
      
      await SurveyAPI.updateSurvey(id!, {
        title: surveyData.title || 'Untitled Survey',
        questions: surveyData,
        settings: {
          theme: 'ez-survey-blue',
          customTheme: ezSurveyBlueTheme
        }
      });
      
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      
      console.log('✅ Auto-save completed');
    } catch (err) {
      console.error('❌ Auto-save failed:', err);
    }
  }, [demoMode, isEditing, id, isSaving]);

  // ✅ PUBLISH SURVEY
  const handlePublish = async () => {
    if (!survey || demoMode) return;

    try {
      setIsLoading(true);
      console.log('🔄 Publishing survey...');
      
      await SurveyAPI.publishSurvey(survey.id);
      setSurvey(prev => prev ? { ...prev, status: 'active' } : null);
      showNotification('Survey published successfully! 🚀', 'success');
      
      console.log('✅ Survey published');
    } catch (err: any) {
      console.error('❌ Publish failed:', err);
      showNotification('Failed to publish survey. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ ENHANCED SHARE FUNCTIONALITY
  const handleShare = async () => {
    if (demoMode) {
      showNotification('Demo Mode: Sign up to share surveys publicly! 🎯', 'info');
      return;
    }

    if (!survey || survey.status !== 'active') {
      showNotification('Please publish the survey first to share it. 📝', 'warning');
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showNotification('Survey link copied to clipboard! 📋', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('❌ Copy failed:', err);
      showNotification('Failed to copy link. Please copy manually.', 'error');
    }
  };

  // ✅ PREVIEW SURVEY
  const handlePreview = () => {
    if (survey) {
      const previewUrl = `/admin/surveys/${survey.id}/preview`;
      window.open(previewUrl, '_blank');
    }
  };

  // ✅ BROWSE TEMPLATES
  const handleBrowseTemplates = () => {
    navigate('/admin/templates');
  };

  // ✅ ENHANCED NAVIGATION
  const handleBack = useCallback(() => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm('You have unsaved changes. Are you sure you want to leave?');
      if (!confirmLeave) return;
    }

    if (demoMode) {
      navigate('/');
    } else {
      navigate('/admin/surveys');
    }
  }, [demoMode, hasUnsavedChanges, navigate]);

  // ✅ UTILITY FUNCTIONS
  const generateShareUrl = (slug?: string) => {
    if (!slug) return '';
    return `${window.location.origin}/s/${slug}`;
  };

  // ✅ ENHANCED NOTIFICATION SYSTEM
  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
    const colors = {
      success: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      error: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', 
      warning: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      info: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)'
    };
    
    const icons = {
      success: '🎉',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };
    
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 16px 20px;
      border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 350px; font-weight: 500;
      transform: translateX(400px); transition: transform 0.3s ease-in-out;
      display: flex; align-items: center;
    `;
    toast.innerHTML = `<span style="margin-right: 8px;">${icons[type]}</span>${message}`;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(400px)';
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 4000);
  };

  const getInitialSurveyData = useCallback(() => {
  // If editing existing survey, return survey data
  if (survey) {
    return survey;
  }
  
  // If template is loaded, create survey with template schema
  if (loadedTemplate) {
    console.log('🔄 Preparing template data for creator:', loadedTemplate.name);
    return {
      id: 'new',
      title: loadedTemplate.name,
      description: loadedTemplate.description,
      // ✅ DIRECT TEMPLATE SCHEMA ASSIGNMENT
      questions: loadedTemplate.schema,
      schema: loadedTemplate.schema,
      organizationId: '',
      createdById: '',
      status: 'draft' as const,
      isTemplate: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      settings: {
        theme: 'ez-survey-blue',
        customTheme: ezSurveyBlueTheme,
        templateId: loadedTemplate.id,
        templateName: loadedTemplate.name,
        createdFromTemplate: true
      }
    } as Survey;
  }
  
  // Default empty survey
  return null;
}, [survey, loadedTemplate]);

  // ✅ ENHANCED LOADING STATE WITH TEMPLATE LOADING
  if (isLoading || templateLoading) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 mx-auto"></div>
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent absolute top-0 left-1/2 transform -translate-x-1/2"></div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {templateLoading ? 'Loading Template...' : 'Loading Survey Builder'}
          </h2>
          <p className="text-gray-600">
            {templateLoading ? 'Preparing your template...' : 'Preparing your survey creation experience...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* ✅ ENHANCED HEADER WITH BLUE THEME + TEMPLATE INFO */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* ✅ LEFT SECTION */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBack}
                className="flex items-center text-gray-600 hover:text-blue-600 transition-colors group"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform" />
                {demoMode ? 'Back to Demo' : 'Back to Surveys'}
              </button>
              
              <div className="h-6 border-l border-gray-300"></div>
              
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  currentMode === 'edit' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  <PencilIcon className={`h-5 w-5 ${
                    currentMode === 'edit' ? 'text-blue-600' : 'text-gray-600'
                  }`} />
                </div>
                
                <div>
                  <div className="flex items-center space-x-2">
                    <h1 className="text-xl font-semibold text-gray-900">
                      {isEditing ? 'Edit Survey' : 'Create New Survey'}
                    </h1>
                    
                    {/* ✅ TEMPLATE INDICATOR */}
                    {loadedTemplate && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 border border-purple-200">
                        <RectangleStackIcon className="h-4 w-4 mr-1" />
                        Template: {loadedTemplate.name}
                      </span>
                    )}
                    
                    {demoMode && (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                        Demo Mode
                      </span>
                    )}
                  </div>
                  
                  {/* ✅ STATUS AND SAVE INDICATOR */}
                  <div className="flex items-center space-x-4 mt-1">
                    {survey && !demoMode && (
                      <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${
                        survey.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {survey.status === 'active' ? '🟢 Published' : '🟡 Draft'}
                      </span>
                    )}
                    
                    {loadedTemplate && (
                      <span className="text-xs text-gray-500">
                        📋 {loadedTemplate.questions} questions • {loadedTemplate.estimatedTime}
                      </span>
                    )}
                    
                    {lastSaved && !demoMode && (
                      <span className="text-xs text-gray-500">
                        💾 Last saved: {lastSaved.toLocaleTimeString()}
                        {hasUnsavedChanges && (
                          <span className="text-orange-600 ml-1">• Unsaved changes</span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ✅ RIGHT SECTION - ACTION BUTTONS */}
            <div className="flex items-center space-x-3">
              {/* ✅ BROWSE TEMPLATES BUTTON */}
              {!loadedTemplate && (
                <button 
                  onClick={handleBrowseTemplates}
                  className="flex items-center px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  <RectangleStackIcon className="h-4 w-4 mr-2" />
                  Browse Templates
                </button>
              )}

              {/* ✅ MODE TOGGLE */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setCurrentMode('edit')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    currentMode === 'edit'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <PencilIcon className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => setCurrentMode('preview')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    currentMode === 'preview'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <EyeIcon className="h-4 w-4 mr-2" />
                  Preview
                </button>
              </div>

              {/* ✅ PREVIEW BUTTON */}
              {survey && (
                <button 
                  onClick={handlePreview}
                  className="flex items-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  title="Open preview in new tab"
                >
                  <PlayIcon className="h-4 w-4 mr-2" />
                  Test
                </button>
              )}

              {/* ✅ PUBLISH BUTTON */}
              {survey && survey.status === 'draft' && !demoMode && (
                <button 
                  onClick={handlePublish}
                  disabled={isLoading}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <DocumentDuplicateIcon className="h-4 w-4 mr-2" />
                  Publish
                </button>
              )}

              {/* ✅ SHARE BUTTON */}
              <button 
                onClick={handleShare}
                disabled={!survey || (survey.status !== 'active' && !demoMode)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  copied 
                    ? 'text-green-700 bg-green-50 border border-green-200' 
                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {copied ? (
                  <>
                    <CheckIcon className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <ShareIcon className="h-4 w-4 mr-2" />
                    Share
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ✅ TEMPLATE SUCCESS BANNER */}
          {loadedTemplate && (
            <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <SparklesIcon className="h-5 w-5 text-purple-600" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-purple-800">Template Applied Successfully!</h3>
                  <p className="text-sm text-purple-700 mt-1">
                    <strong>"{loadedTemplate.name}"</strong> template has been loaded. 
                    You can now customize the questions and settings to fit your needs.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ✅ ERROR DISPLAY */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <div className="text-red-600 mr-3">❌</div>
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ✅ SAVING INDICATOR */}
      {isSaving && (
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-3">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-3"></div>
            <span className="text-sm font-medium text-blue-800">
              Saving survey{loadedTemplate ? ' from template' : ''}...
            </span>
          </div>
        </div>
      )}

      {/* ✅ SURVEY BUILDER CONTENT WITH TEMPLATE SUPPORT */}
   <div className="flex-1 overflow-hidden bg-white">
  <SurveyCreatorWidget
    surveyId={id}
    onSave={handleSave}
    onAutoSave={handleAutoSave}
    demoMode={demoMode}
    initialData={getInitialSurveyData()}
    mode={currentMode}
    onDataChange={() => setHasUnsavedChanges(true)}
  />
</div>
    </div>
  );
};

export default React.memo(SurveyBuilderContainer);
