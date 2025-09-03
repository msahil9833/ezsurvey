// src/pages/admin/Templates.tsx - COMPLETE PRODUCTION VERSION
import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  EyeIcon,
  ClipboardDocumentIcon,
  SparklesIcon,
  ChevronRightIcon,
  PlayIcon,
  DocumentDuplicateIcon,
  FireIcon,
  ArrowPathIcon,
  PlusIcon,
  XMarkIcon,
  CheckIcon,
  HeartIcon,
  UserGroupIcon,
  CalendarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

import { useAuth } from '../../context/AuthContext';

// ✅ IMPORT YOUR TEMPLATES DATA
import { 
  freeTemplates, 
  templateCategories, 
  getTemplatesByCategory, 
  getTemplateById,
  SurveyTemplate 
} from '../../data/templates';

// ✅ State interface following SurveyManagement pattern
interface TemplatesState {
  templates: SurveyTemplate[];
  loading: boolean;
  error: string | null;
  selectedCategory: string;
  searchQuery: string;
  sortBy: 'popular' | 'newest' | 'rating' | 'name';
}

interface PreviewModalState {
  isOpen: boolean;
  template: SurveyTemplate | null;
}

const Templates: React.FC = () => {
  const { user, organization } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ State management - EXACT SAME PATTERN AS SURVEYMANAGEMENT
  const [state, setState] = useState<TemplatesState>({
    templates: [],
    loading: true,
    error: null,
    selectedCategory: 'all',
    searchQuery: '',
    sortBy: 'popular'
  });

  const [previewModal, setPreviewModal] = useState<PreviewModalState>({
    isOpen: false,
    template: null
  });

  // ✅ LOAD TEMPLATES - SAME PATTERN AS SURVEYMANAGEMENT
  const loadTemplates = useCallback(async () => {
    try {
      console.log('🔧 Loading templates...');
      setState(prev => ({ ...prev, loading: true, error: null }));

      // Simulate API delay for realistic loading
      await new Promise(resolve => setTimeout(resolve, 500));

      const filteredTemplates = getTemplatesByCategory(state.selectedCategory);
      
      setState(prev => ({
        ...prev,
        templates: filteredTemplates,
        loading: false
      }));

      console.log('✅ Templates loaded:', filteredTemplates.length);
    } catch (error: any) {
      console.error('❌ Error loading templates:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to load templates'
      }));
    }
  }, [state.selectedCategory]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates, location.pathname]);

  // ✅ Window focus refresh - SAME AS SURVEYMANAGEMENT
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔧 Window focused, refreshing templates...');
      loadTemplates();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadTemplates]);

  // ✅ Enhanced filtering and sorting - SAME PATTERN
  const filteredAndSortedTemplates = state.templates
    .filter((template) => {
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        return (
          template.name.toLowerCase().includes(query) ||
          template.description.toLowerCase().includes(query) ||
          template.tags.some(tag => tag.toLowerCase().includes(query))
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (state.sortBy) {
        case 'popular':
          return (b.usageCount || 0) - (a.usageCount || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'newest':
          return a.name.localeCompare(b.name); // Since we don't have dates
        default:
          return 0;
      }
    });

  // ✅ TEMPLATE ACTIONS
  const handleUseTemplate = (template: SurveyTemplate) => {
    showNotification(`🚀 Loading template "${template.name}"...`, 'info');
    navigate(`/admin/surveys/new?template=${template.id}`);
  };

  const handlePreviewTemplate = (template: SurveyTemplate) => {
    setPreviewModal({
      isOpen: true,
      template
    });
  };

  // ✅ NOTIFICATION SYSTEM - EXACT SAME AS SURVEYMANAGEMENT
  const showNotification = (message: string, type: "success" | "error" | "warning" | "info") => {
    const colors = {
      success: "#10B981",
      error: "#EF4444",
      warning: "#F59E0B",
      info: "#3B82F6",
    };

    const toast = document.createElement("div");
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 16px 20px;
      border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 350px; font-weight: 500;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 4000);
  };

  // ✅ Loading state - EXACT SAME PATTERN AS SURVEYMANAGEMENT
  if (state.loading && state.templates.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <DocumentDuplicateIcon className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <p className="mt-4 text-slate-700 font-medium">Loading templates...</p>
          <p className="mt-2 text-sm text-slate-500">Fetching professional survey templates</p>
        </div>
      </div>
    );
  }

  // ✅ Error state - EXACT SAME PATTERN
  if (state.error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DocumentDuplicateIcon className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Failed to load templates</h3>
          <p className="text-red-600 mb-6 bg-red-50 p-3 rounded-lg border border-red-200">{state.error}</p>
          <button
            onClick={() => loadTemplates()}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* ✅ ENHANCED HEADER - EXACT SAME STYLE AS SURVEYMANAGEMENT */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center">
                <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 mr-4 shadow-lg">
                  <DocumentDuplicateIcon className="h-8 w-8 text-white" />
                </div>
                Survey Templates
              </h1>
              <p className="text-slate-600 mt-2">
                Professional survey templates for <span className="font-medium text-indigo-600">{organization?.name}</span>
              </p>
              <div className="mt-3 flex space-x-6 text-sm">
                <span className="flex items-center text-slate-700">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  Total: <span className="font-semibold ml-1">{freeTemplates.length}</span>
                </span>
                <span className="flex items-center text-slate-700">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
                  Free: <span className="font-semibold ml-1">{freeTemplates.filter(t => !t.isPremium).length}</span>
                </span>
                <span className="flex items-center text-slate-700">
                  <div className="w-2 h-2 bg-amber-500 rounded-full mr-2"></div>
                  Categories: <span className="font-semibold ml-1">{templateCategories.length - 1}</span>
                </span>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => loadTemplates()}
                disabled={state.loading}
                className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 bg-white rounded-lg hover:bg-slate-50 transition-all duration-200 disabled:opacity-50 shadow-sm hover:shadow-md"
              >
                <ArrowPathIcon className={`h-4 w-4 mr-2 ${state.loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              <button
                onClick={() => navigate('/admin/surveys/new')}
                className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Create From Scratch
              </button>
            </div>
          </div>

          {/* ✅ ENHANCED STATS CARDS - SAME STYLE */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">All Templates</p>
                  <p className="text-2xl font-bold">{freeTemplates.length}</p>
                  <p className="text-purple-200 text-xs mt-1">Available</p>
                </div>
                <DocumentDuplicateIcon className="h-8 w-8 text-purple-200" />
              </div>
            </div>
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium">Free Templates</p>
                  <p className="text-2xl font-bold">{freeTemplates.filter(t => !t.isPremium).length}</p>
                  <p className="text-emerald-200 text-xs mt-1">No cost</p>
                </div>
                <CheckIcon className="h-8 w-8 text-emerald-200" />
              </div>
            </div>
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium">Most Popular</p>
                  <p className="text-2xl font-bold">{freeTemplates.filter(t => (t.rating || 0) >= 4.5).length}</p>
                  <p className="text-amber-200 text-xs mt-1">Highly rated</p>
                </div>
                <FireIcon className="h-8 w-8 text-amber-200" />
              </div>
            </div>
            <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm font-medium">Categories</p>
                  <p className="text-2xl font-bold">{templateCategories.length - 1}</p>
                  <p className="text-indigo-200 text-xs mt-1">Industries</p>
                </div>
                <SparklesIcon className="h-8 w-8 text-indigo-200" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ ENHANCED SEARCH AND FILTERS - SAME AS SURVEYMANAGEMENT */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search templates by name, description, or tags..."
                  value={state.searchQuery}
                  onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                />
              </div>
              <select
                value={state.sortBy}
                onChange={(e) => setState(prev => ({ ...prev, sortBy: e.target.value as any }))}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
              >
                <option value="popular">🔥 Most Popular</option>
                <option value="rating">⭐ Highest Rated</option>
                <option value="name">🔤 Name (A-Z)</option>
                <option value="newest">📅 Newest</option>
              </select>
            </div>
          </div>

          {/* ✅ CATEGORY TABS */}
          <nav className="flex space-x-8">
            {templateCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setState(prev => ({ ...prev, selectedCategory: category.id }))}
                className={`py-3 px-1 border-b-2 font-medium text-sm transition-all duration-200 flex items-center ${
                  state.selectedCategory === category.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  state.selectedCategory === category.id 
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  {category.count}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* ✅ TEMPLATES GRID - SAME AS SURVEYMANAGEMENT */}
      <div className="p-6">
        {filteredAndSortedTemplates.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <DocumentDuplicateIcon className="h-12 w-12 text-purple-600" />
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 mb-2">
              {state.searchQuery ? "No templates match your search" : "No templates found"}
            </h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">
              {state.searchQuery ? "Try adjusting your search terms or browse different categories." : "Browse our professional templates or create from scratch."}
            </p>
            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={() => setState(prev => ({ ...prev, searchQuery: '', selectedCategory: 'all' }))}
                className="inline-flex items-center px-6 py-3 border border-slate-300 text-slate-700 bg-white rounded-lg hover:bg-slate-50 transition-all duration-200 shadow-sm hover:shadow-md"
              >
                Clear Filters
              </button>
              <button
                onClick={() => navigate('/admin/surveys/new')}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Create From Scratch
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAndSortedTemplates.map((template) => (
              <div
                key={template.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 overflow-hidden group hover:scale-[1.02]"
              >
                {/* ✅ Template Header */}
                <div className="h-48 bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl mb-2">
                        {template.category === 'business' ? '🏢' : 
                         template.category === 'employee' ? '👥' : 
                         template.category === 'education' ? '🎓' : '📋'}
                      </div>
                      <p className="text-sm text-slate-500 font-medium">SurveyJS Template</p>
                    </div>
                  </div>
                  
                  {/* Premium Badge */}
                  {template.isPremium && (
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg">
                        <SparklesIcon className="h-3 w-3 mr-1" />
                        PRO
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handlePreviewTemplate(template)}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
                      title="Preview Template"
                    >
                      <EyeIcon className="h-4 w-4 text-slate-700" />
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  {/* ✅ Template Info */}
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {template.name}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                      {template.description}
                    </p>
                  </div>

                  {/* ✅ Template Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg">
                    <div className="text-center">
                      <div className="flex items-center justify-center w-8 h-8 bg-amber-100 rounded-full mx-auto mb-1">
                        <StarIcon className="h-4 w-4 text-amber-600" />
                      </div>
                      <p className="text-sm font-bold text-slate-900">{template.rating || 4.8}</p>
                      <p className="text-xs text-slate-500">Rating</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full mx-auto mb-1">
                        <UserGroupIcon className="h-4 w-4 text-blue-600" />
                      </div>
                      <p className="text-sm font-bold text-slate-900">{(template.usageCount || 0).toLocaleString()}</p>
                      <p className="text-xs text-slate-500">Uses</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center w-8 h-8 bg-emerald-100 rounded-full mx-auto mb-1">
                        <ClockIcon className="h-4 w-4 text-emerald-600" />
                      </div>
                      <p className="text-sm font-bold text-slate-900">{template.questions}</p>
                      <p className="text-xs text-slate-500">Questions</p>
                    </div>
                  </div>

                  {/* ✅ Template Features */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1">
                      {template.features.slice(0, 2).map((feature, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                          {feature}
                        </span>
                      ))}
                      {template.features.length > 2 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                          +{template.features.length - 2} more
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-2">⏱️ {template.estimatedTime}</p>
                  </div>

                  {/* ✅ Action Buttons */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleUseTemplate(template)}
                      className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-medium text-sm flex items-center justify-center shadow-lg hover:shadow-xl"
                    >
                      <PlayIcon className="h-4 w-4 mr-2" />
                      Use Template
                    </button>
                    <button
                      onClick={() => handlePreviewTemplate(template)}
                      className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                    >
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ✅ PREVIEW MODAL */}
      {previewModal.isOpen && previewModal.template && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div 
              className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm" 
              onClick={() => setPreviewModal({ isOpen: false, template: null })}
            ></div>
            
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full max-h-[90vh] overflow-y-auto">
              <div className="bg-white px-6 py-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-indigo-100 mr-3 shadow-sm">
                      <EyeIcon className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Template Preview</h3>
                      <p className="text-sm text-slate-500 mt-1">{previewModal.template.name}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPreviewModal({ isOpen: false, template: null })}
                    className="text-slate-400 hover:text-slate-600 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Template Details */}
                <div className="mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{previewModal.template.questions}</p>
                      <p className="text-sm text-slate-600">Questions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{previewModal.template.estimatedTime}</p>
                      <p className="text-sm text-slate-600">Estimated Time</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-slate-900">{previewModal.template.rating}/5</p>
                      <p className="text-sm text-slate-600">Rating</p>
                    </div>
                  </div>
                </div>

                {/* Features */}
                <div className="mb-6">
                  <h4 className="font-semibold text-slate-900 mb-3">✨ Features Included</h4>
                  <div className="flex flex-wrap gap-2">
                    {previewModal.template.features.map((feature, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-indigo-100 text-indigo-700">
                        <CheckIcon className="h-4 w-4 mr-2" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h4 className="font-semibold text-slate-900 mb-3">📝 Description</h4>
                  <p className="text-slate-600 leading-relaxed">{previewModal.template.description}</p>
                </div>

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleUseTemplate(previewModal.template!)}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 font-medium flex items-center justify-center shadow-lg hover:shadow-xl"
                  >
                    <PlayIcon className="h-5 w-5 mr-2" />
                    Use This Template
                  </button>
                  <button
                    onClick={() => setPreviewModal({ isOpen: false, template: null })}
                    className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(Templates);
