// src/components/survey-builder/SurveyCreator.tsx - V2 COMPATIBLE + TEMPLATE SUPPORT
import React, { useState, useEffect, useCallback } from 'react';
import { 
  SurveyCreatorComponent, 
  SurveyCreator 
} from 'survey-creator-react';
import { 
  ICreatorOptions,
  SurveyCreatorModel,
  UploadFileEvent 
} from 'survey-creator-core';
import { useAuth } from '../../context/AuthContext';

// Import required styles
import 'survey-core/survey-core.css';
import 'survey-creator-core/survey-creator-core.css';
import surveyAPI from '../../api/surveyAPI';

// ✅ V2 COMPATIBLE BLUE THEME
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
    "--sjs-editor-activebordercolor": "rgba(59, 130, 246, 1)"
  }
};

// ✅ Updated interface to match SurveyBuilderContainer
interface SurveyCreatorProps {
  surveyId?: string;
  onSave?: (surveyData: any) => void;
  onAutoSave?: (surveyData: any) => void;
  demoMode?: boolean;
  initialData?: any;
  mode?: 'edit' | 'preview';
  onDataChange?: () => void;
}

const SurveyCreatorWidget: React.FC<SurveyCreatorProps> = ({ 
  surveyId, 
  onSave,
  onAutoSave,
  demoMode = false,
  initialData,
  mode = 'edit',
  onDataChange
}) => {
  const { user } = useAuth();
  const [creator, setCreator] = useState<SurveyCreator | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Mock user data for demo mode
  const demoUser = {
    userId: 'demo-user-001',
    organizationId: 'demo-org-001',
    role: 'admin',
    email: 'demo@example.com'
  };

  const currentUser = user || (demoMode ? demoUser : null);

  // ✅ V2 COMPATIBLE CREATOR OPTIONS - NO DEPRECATED PROPERTIES
  const creatorOptions: ICreatorOptions = {
    showLogicTab: true,
    showTranslationTab: false,
    showJSONEditorTab: true,
    showTestSurveyTab: true,
    showEmbeddedSurveyTab: false,
    
    // ✅ V2 COMPATIBLE PROPERTIES (NO showPropertyGrid)
    showSidebar: demoMode || currentUser?.role !== 'viewer', // ✅ INSTEAD OF showPropertyGrid
    showToolbox: true,
    isAutoSave: false, // We handle auto-save manually
    haveCommercialLicense: true, // ✅ ENABLE PRO FEATURES
    
    // Question types available
    questionTypes: [
      'radiogroup',     // Single choice
      'checkbox',       // Multiple choice  
      'rating',         // Likert scale/Rating
      'nps',           // NPS
      'text',          // Short text
      'comment',       // Long text
      'expression',    // Number/Expression
      'dropdown',      // Dropdown
      'boolean',       // Yes/No
      'datepicker',    // Date picker
      'ranking',       // Ranking
      'matrix',        // Matrix/rating grid
      'file',          // File upload
      'matrixdropdown', // Matrix dropdown
      'matrixdynamic',  // Dynamic matrix
      'multipletext',   // Multiple text
      'imagepicker',    // Image picker (PRO)
      'signaturepad'    // Signature (PRO)
    ]
  };

  // ✅ Default survey template
  const defaultSurveyJson = {
    title: demoMode ? 'Demo Survey' : 'New Survey',
    description: demoMode ? 'This is a demonstration survey' : '',
    logoPosition: 'right',
    pages: [{
      name: 'page1',
      elements: [{
        type: 'text',
        name: 'question1',
        title: 'Please enter your feedback',
        placeholder: 'Your feedback here...'
      }]
    }],
    showProgressBar: 'bottom',
    showQuestionNumbers: 'on',
    completedHtml: '<h3>Thank you for your feedback!</h3>',
  };

  // ✅ Auto-save with debouncing
  const debouncedAutoSave = useCallback(
    debounce((surveyData: any) => {
      if (onAutoSave && !demoMode && surveyId) {
        onAutoSave(surveyData);
      }
    }, 2000), // 2 second delay
    [onAutoSave, demoMode, surveyId]
  );

  // ✅ Initialize creator
  useEffect(() => {
    if (!creator && (currentUser || demoMode)) {
      console.log('🔄 Initializing SurveyJS Creator V2...');
      
      const newCreator = new SurveyCreator(creatorOptions);
      
      // ✅ APPLY BLUE THEME
      newCreator.theme = ezSurveyBlueTheme;
      
      // ✅ Manual save function
      newCreator.saveSurveyFunc = async (saveNo: number, callback: (num: number, status: boolean) => void) => {
        setIsSaving(true);
        
        try {
          const surveyData = {
            title: newCreator.survey.title || 'Untitled Survey',
            description: newCreator.survey.description || '',
            questions: newCreator.JSON,
            settings: {
              theme: 'ez-survey-blue',
              customTheme: ezSurveyBlueTheme,
              showProgressBar: newCreator.JSON.showProgressBar || false,
              showQuestionNumbers: newCreator.JSON.showQuestionNumbers || 'on',
            }
          };

          if (demoMode) {
            console.log('Demo Mode - Survey data:', surveyData);
            setTimeout(() => {
              onSave?.(surveyData);
              callback(saveNo, true);
              setLastSaved(new Date());
            }, 1000);
            return;
          }

          // Real save
          onSave?.(surveyData);
          callback(saveNo, true);
          setLastSaved(new Date());

        } catch (error) {
          console.error('Save error:', error);
          callback(saveNo, false);
        } finally {
          setIsSaving(false);
        }
      };

      // ✅ Enhanced file upload
      newCreator.onUploadFile.add(async (_: SurveyCreatorModel, options: UploadFileEvent) => {
        if (demoMode) {
          setTimeout(() => {
            options.callback('success', 'https://via.placeholder.com/300x200?text=Demo+File');
          }, 1500);
          return;
        }

        try {
          const file = options.files[0];
          if (!file) {
            options.callback('error');
            return;
          }

          const result = await surveyAPI.uploadFile(file, currentUser?.organizationId || '');
          
          if (result.success) {
            options.callback('success', result.fileUrl);
          } else {
            options.callback('error');
          }
        } catch (error) {
          console.error('File upload error:', error);
          options.callback('error');
        }
      });

      // ✅ Auto-save on changes
      newCreator.onModified.add(() => {
        if (onDataChange) {
          onDataChange();
        }
        
        // Trigger auto-save
        if (!demoMode && surveyId) {
          const surveyData = {
            title: newCreator.survey.title || 'Untitled Survey',
            questions: newCreator.JSON,
          };
          debouncedAutoSave(surveyData);
        }
      });

      // ✅ INITIAL DATA LOADING
      const surveyJson = getInitialSurveyData();
      newCreator.text = JSON.stringify(surveyJson);
      
      console.log('✅ Creator initialized with data:', surveyJson.title);
      setCreator(newCreator);
    }
  }, [currentUser, surveyId, demoMode, onSave, onAutoSave, onDataChange, debouncedAutoSave]);

  // ✅ TEMPLATE DATA LOADING - KEY FIX
  useEffect(() => {
    if (creator && initialData) {
      console.log('🔄 Updating creator with new data:', initialData.title);
      
      const surveyJson = getInitialSurveyData();
      creator.text = JSON.stringify(surveyJson);
      
      console.log('✅ Creator updated with template/survey data');
    }
  }, [creator, initialData]);

  // ✅ HELPER FUNCTION TO GET CORRECT SURVEY DATA
  const getInitialSurveyData = () => {
    // If we have initial data (survey or template)
    if (initialData) {
      // If it's a survey with questions
      if (initialData.questions) {
        // Check if questions is already a JSON object or a string
        if (typeof initialData.questions === 'object') {
          return initialData.questions;
        } else {
          try {
            return JSON.parse(initialData.questions);
          } catch (error) {
            console.error('Error parsing survey questions:', error);
            return defaultSurveyJson;
          }
        }
      }
      // If it's direct template schema
      else if (initialData.schema) {
        return initialData.schema;
      }
      // If it has a title/description, create basic structure
      else if (initialData.title) {
        return {
          ...defaultSurveyJson,
          title: initialData.title,
          description: initialData.description || ''
        };
      }
    }
    
    // Return default
    return defaultSurveyJson;
  };

  // ✅ Handle mode changes
  useEffect(() => {
    if (creator) {
      if (mode === 'preview') {
        creator.activeTab = 'test';
      } else {
        creator.activeTab = 'designer';
      }
    }
  }, [mode, creator]);

  // ✅ Auth checks (unchanged)
  if (!currentUser && !demoMode) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Please log in to access Survey Builder</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Continue in Demo Mode
          </button>
        </div>
      </div>
    );
  }

  if (currentUser?.role === 'viewer' && !demoMode) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Viewers cannot create or edit surveys</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            View in Demo Mode
          </button>
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Survey Creator...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-screen bg-gray-50">
      {/* ✅ Status indicators */}
      {demoMode && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4">
          <p className="text-sm text-yellow-700">
            <strong>Demo Mode:</strong> Changes will not be permanently saved.
          </p>
        </div>
      )}
      
      {/* ✅ Saving indicator */}
      {isSaving && (
        <div className="fixed top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          {demoMode ? 'Simulating save...' : 'Saving survey...'}
        </div>
      )}

      {/* ✅ Auto-save indicator */}
      {lastSaved && !demoMode && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-3 py-1 rounded text-xs z-50">
          Last saved: {lastSaved.toLocaleTimeString()}
        </div>
      )}
      
      {/* ✅ Survey Creator */}
      <div style={{ height: demoMode ? 'calc(100vh - 60px)' : '100vh', width: '100%' }}>
        <SurveyCreatorComponent creator={creator} />
      </div>
    </div>
  );
};

// ✅ Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export default React.memo(SurveyCreatorWidget);
