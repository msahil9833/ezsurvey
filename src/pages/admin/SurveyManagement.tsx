// src/pages/admin/SurveyManagement.tsx - FIXED SURVEY USAGE TRACKING

import {
  ArrowPathIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  EyeIcon,
  LinkIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  PlusIcon,
  QrCodeIcon,
  ShareIcon,
  SwatchIcon,
  TrophyIcon,
  UserGroupIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import trialService from "../../api/trialService";
import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// ✅ PRODUCTION LIBRARIES
import QRCode from "react-qr-code";
import {
  LinkedinIcon,
  LinkedinShareButton,
  TelegramIcon,
  TelegramShareButton,
  TwitterIcon,
  TwitterShareButton,
  WhatsappIcon,
  WhatsappShareButton
} from "react-share";

import SurveyAPI, { Survey } from "../../api/surveyAPI";
import { useAuth } from "../../context/AuthContext";

interface SurveyManagementState {
  surveys: Survey[];
  loading: boolean;
  error: string | null;
  selectedTab: "all" | "active" | "draft" | "closed";
  currentPage: number;
  totalPages: number;
  copiedSurveyId: string | null;
  searchQuery: string;
  sortBy: "newest" | "oldest" | "name" | "responses";
  // 🔥 FIXED TRIAL STATE
  trialStatus: any | null;
  usageLimits: any | null;
  showUpgradePrompt: boolean;
  // 🔥 ADD REAL SURVEY COUNT
  actualSurveyCount: number;
  isTrackingUsage: boolean;
}

interface ShareModalState {
  isOpen: boolean;
  survey: Survey | null;
}

interface QRCustomization {
  size: number;
  fgColor: string;
  bgColor: string;
  level: 'L' | 'M' | 'Q' | 'H';
  includeMargin: boolean;
  logoUrl?: string;
}

const SurveyManagement: React.FC = () => {
  const { user, organization } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [state, setState] = useState<SurveyManagementState>({
    surveys: [],
    loading: true,
    error: null,
    selectedTab: "all",
    currentPage: 1,
    totalPages: 1,
    copiedSurveyId: null,
    searchQuery: "",
    sortBy: "newest",
    // 🔥 FIXED TRIAL INITIAL STATE
    trialStatus: null,
    usageLimits: null,
    showUpgradePrompt: false,
    actualSurveyCount: 0,
    isTrackingUsage: false,
  });

  const [shareModal, setShareModal] = useState<ShareModalState>({
    isOpen: false,
    survey: null,
  });

  const [qrCustomization, setQRCustomization] = useState<QRCustomization>({
    size: 250,
    fgColor: "#1f2937",
    bgColor: "#ffffff",
    level: "M",
    includeMargin: true,
    logoUrl: undefined
  });

  // 🔥 NOTIFICATION SYSTEM
  const showNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    console.log(`${type.toUpperCase()}: ${message}`);
    // You can integrate with your notification system here
  };

  // ✅ REAL API DATA LOADING WITH USAGE TRACKING
  const loadSurveys = useCallback(async (page = 1) => {
    try {
      console.log("🔧 Loading surveys from API...");
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const response = await SurveyAPI.getSurveys(page, 12);
      console.log("🔧 Surveys loaded from API:", response.data);

      setState((prev) => ({
        ...prev,
        surveys: response.data,
        loading: false,
        currentPage: response.pagination.page,
        totalPages: response.pagination.totalPages,
        // 🔥 UPDATE ACTUAL SURVEY COUNT FROM API RESPONSE
        actualSurveyCount: response.data.length,
      }));
    } catch (error: any) {
      console.error("🔧 Error loading surveys:", error);
      setState((prev) => ({
        ...prev,
        loading: false,
        error: error.message || "Failed to load surveys",
      }));
    }
  }, []);

  // 🔥 FIXED TRIAL DATA LOADING WITH REAL SURVEY COUNT
  const loadTrialData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isTrackingUsage: true }));

      // Skip for SuperAdmin
      if (user?.role === 'superAdmin') {
        setState(prev => ({
          ...prev,
          trialStatus: { isPremium: true },
          usageLimits: { unlimited: true },
          isTrackingUsage: false
        }));
        return;
      }

      const [trialResponse, analyticsResponse] = await Promise.all([
        trialService.getTrialStatus(),
        trialService.getTrialAnalytics()
      ]);

      console.log("🔥 Trial Response:", trialResponse.data);
      console.log("🔥 Analytics Response:", analyticsResponse.data);

      // 🔥 USE REAL SURVEY COUNT FROM CURRENT SURVEYS
      const realSurveyCount = state.surveys.length || state.actualSurveyCount;
      
      setState(prev => ({
        ...prev,
        trialStatus: trialResponse.data,
        usageLimits: {
          ...analyticsResponse.data,
          // 🔥 OVERRIDE WITH REAL COUNT
          currentUsage: {
            ...analyticsResponse.data.currentUsage,
            surveys: realSurveyCount
          }
        },
        isTrackingUsage: false
      }));

      console.log("🔥 Updated usage with real survey count:", realSurveyCount);
    } catch (error) {
      console.error("Failed to load trial data:", error);
      setState(prev => ({ ...prev, isTrackingUsage: false }));
    }
  }, [user?.role, state.surveys.length, state.actualSurveyCount]);

  // Update existing useEffect to include trial data
  useEffect(() => {
    loadSurveys();
  }, [loadSurveys, location.pathname]);

  // 🔥 SEPARATE useEffect FOR TRIAL DATA AFTER SURVEYS LOAD
  useEffect(() => {
    if (!state.loading && state.surveys.length >= 0) {
      loadTrialData();
    }
  }, [state.surveys.length, user?.role]);

  useEffect(() => {
    const handleFocus = () => {
      console.log("🔧 Window focused, refreshing surveys...");
      loadSurveys();
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadSurveys]);

  // ✅ Enhanced filtering and sorting
  const filteredAndSortedSurveys = state.surveys
    .filter((survey) => {
      if (state.selectedTab !== "all" && survey.status !== state.selectedTab) {
        return false;
      }
      
      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        return (
          survey.title.toLowerCase().includes(query) ||
          survey.description?.toLowerCase().includes(query)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      switch (state.sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "name":
          return a.title.localeCompare(b.title);
        case "responses":
          return (b._count?.responses || 0) - (a._count?.responses || 0);
        default:
          return 0;
      }
    });

  // 🔥 FIXED TRIAL BANNER COMPONENT
  const TrialBanner = () => {
    if (!state.trialStatus || state.trialStatus.isPremium || user?.role === 'superAdmin') {
      return null;
    }

    const { isActive, daysRemaining, warningLevel, progressPercentage } = state.trialStatus;
    
    if (!isActive) return null;

    const warningColors = {
      none: 'from-blue-500 to-blue-600',
      low: 'from-blue-500 to-blue-600',
      medium: 'from-amber-500 to-amber-600',
      high: 'from-orange-500 to-orange-600',
      critical: 'from-red-500 to-red-600'
    };

    return (
      <div className={`bg-gradient-to-r ${warningColors[warningLevel as keyof typeof warningColors]} text-white p-4 mb-6 rounded-xl shadow-lg`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-white bg-opacity-20 rounded-lg mr-3">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold">
                🎯 Trial Active - {daysRemaining} days remaining
              </p>
              <p className="text-sm opacity-90">
                {daysRemaining <= 3 ? 'Trial ending soon!' : 'Exploring all features'}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/admin/upgrade')}
            className="bg-white text-slate-900 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Upgrade Now
          </button>
        </div>
        <div className="mt-3 bg-white bg-opacity-20 rounded-full h-2">
          <div 
            className="bg-white h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>
    );
  };

  // 🔥 FIXED USAGE PROGRESS COMPONENT WITH REAL SURVEY COUNT
  const UsageProgress = () => {
    if (!state.usageLimits || state.usageLimits.unlimited || user?.role === 'superAdmin') {
      return null;
    }

    const { currentUsage, usageTracking } = state.usageLimits;
    const surveyUsage = usageTracking?.find((u: { metricType: string; }) => u.metricType === 'surveys');

    if (!surveyUsage) return null;

    // 🔥 USE REAL SURVEY COUNT FROM STATE
    const realSurveyCount = state.surveys.length;
    const planLimit = surveyUsage.planLimit;
    const percentage = (realSurveyCount / planLimit) * 100;
    const isNearLimit = percentage >= 80;

    console.log("🔥 Usage Progress Debug:", {
      realSurveyCount,
      planLimit,
      percentage,
      surveysInState: state.surveys.length,
      currentUsage
    });

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-900">📊 Survey Usage</h3>
          {isNearLimit && (
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
              Near Limit
            </span>
          )}
          {state.isTrackingUsage && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              Updating...
            </span>
          )}
        </div>
        <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
          <span>{realSurveyCount} of {planLimit} surveys used</span>
          <span>{Math.round(percentage)}%</span>
        </div>
        <div className="bg-slate-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-500 ${
              percentage >= 100 ? 'bg-red-500' : 
              percentage >= 80 ? 'bg-amber-500' : 
              'bg-emerald-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
        {percentage >= 80 && (
          <p className="text-xs text-amber-600 mt-2">
            ⚠️ You're approaching your survey limit. Consider upgrading to continue creating surveys.
          </p>
        )}
        {percentage >= 100 && (
          <p className="text-xs text-red-600 mt-2">
            🚫 Survey limit reached! Upgrade now to create unlimited surveys.
          </p>
        )}
      </div>
    );
  };

  // 🔥 UPGRADE PROMPT MODAL
  const UpgradePromptModal = () => {
    if (!state.showUpgradePrompt) return null;

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
          <div className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>
          <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
            <div className="bg-white px-6 py-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <TrophyIcon className="h-8 w-8 text-amber-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Survey Limit Reached!</h3>
                <p className="text-slate-600 mb-6">
                  You've reached your trial limit of 3 surveys. Upgrade to continue creating unlimited surveys.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setState(prev => ({ ...prev, showUpgradePrompt: false }))}
                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    Maybe Later
                  </button>
                  <button
                    onClick={() => {
                      setState(prev => ({ ...prev, showUpgradePrompt: false }));
                      navigate('/admin/upgrade');
                    }}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700"
                  >
                    Upgrade Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ✅ SHARE FUNCTIONS (Keep existing ones)
  const handleShareSurvey = (survey: Survey) => {
    if (survey.status !== "active") {
      showNotification("Please publish the survey first to share it", "warning");
      return;
    }

    setShareModal({
      isOpen: true,
      survey,
    });
  };

  const shareViaEmail = (survey: Survey) => {
    const shareUrl = `${window.location.origin}/survey/${survey.slug}`;
    const subject = encodeURIComponent(`📋 Survey Invitation: ${survey.title}`);
    const body = encodeURIComponent(
      `Hi there! 👋\n\nI'd like to invite you to participate in our survey: "${survey.title}"\n\n${survey.description || 'Your feedback is valuable to us and will help improve our services.'}\n\n🔗 Survey Link: ${shareUrl}\n\nEstimated time: 3-5 minutes\n\nThank you for your time!\n\nBest regards,\n${user?.firstName} ${user?.lastName}\n${organization?.name}`
    );
    
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
    showNotification("📧 Email client opened with survey details", "success");
    setShareModal({ isOpen: false, survey: null });
  };

  const shareViaLink = async (survey: Survey) => {
    const shareUrl = `${window.location.origin}/survey/${survey.slug}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setState((prev) => ({ ...prev, copiedSurveyId: survey.id }));
      showNotification("📋 Survey link copied to clipboard!", "success");

      setTimeout(() => {
        setState((prev) => ({ ...prev, copiedSurveyId: null }));
      }, 3000);
      
      setShareModal({ isOpen: false, survey: null });
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
        showNotification("📋 Survey link copied to clipboard!", "success");
      } catch (execError) {
        showNotification(`Survey link: ${shareUrl}`, "info");
      }
      
      document.body.removeChild(textArea);
      setShareModal({ isOpen: false, survey: null });
    }
  };

  // ✅ ADVANCED QR CODE DOWNLOAD WITH CUSTOMIZATION
  const downloadCustomQRCode = (survey: Survey) => {
    const svg = document.getElementById(`qr-${survey.id}`);
    if (!svg) return;

    // Create canvas for high-quality export
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // High resolution for crisp QR codes
    const scale = 2;
    canvas.width = qrCustomization.size * scale;
    canvas.height = qrCustomization.size * scale;
    
    const data = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    img.onload = () => {
      // Background
      ctx!.fillStyle = qrCustomization.bgColor;
      ctx!.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw QR code
      ctx!.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Add logo if provided
      if (qrCustomization.logoUrl) {
        const logo = new Image();
        logo.crossOrigin = 'anonymous';
        logo.onload = () => {
          const logoSize = canvas.width * 0.2; // 20% of QR size
          const logoX = (canvas.width - logoSize) / 2;
          const logoY = (canvas.height - logoSize) / 2;
          
          // White background for logo
          ctx!.fillStyle = 'white';
          ctx!.fillRect(logoX - 10, logoY - 10, logoSize + 20, logoSize + 20);
          
          // Draw logo
          ctx!.drawImage(logo, logoX, logoY, logoSize, logoSize);
          
          downloadCanvas();
        };
        logo.src = qrCustomization.logoUrl;
      } else {
        downloadCanvas();
      }
    };
    
    const downloadCanvas = () => {
      const link = document.createElement('a');
      link.download = `${survey.title.replace(/[^a-zA-Z0-9]/g, '-')}-QR-Code.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      
      URL.revokeObjectURL(url);
      showNotification("📱 Custom QR code downloaded successfully!", "success");
    };
    
    img.src = url;
  };

  // ✅ Keep all existing functions
  const handleDeleteSurvey = async (surveyId: string, surveyTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete "${surveyTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await SurveyAPI.deleteSurvey(surveyId);
      setState((prev) => ({
        ...prev,
        surveys: prev.surveys.filter((s) => s.id !== surveyId),
      }));
      showNotification("Survey deleted successfully", "success");
      // 🔥 REFRESH TRIAL DATA AFTER DELETE
      loadTrialData();
    } catch (error: any) {
      showNotification(error.message || "Failed to delete survey", "error");
    }
  };

  const handleCloneSurvey = async (survey: Survey) => {
    try {
      const clonedSurvey = await SurveyAPI.cloneSurvey(survey.id, `${survey.title} (Copy)`);
      setState((prev) => ({
        ...prev,
        surveys: [clonedSurvey.data, ...prev.surveys],
      }));
      showNotification("Survey cloned successfully", "success");
      // 🔥 REFRESH TRIAL DATA AFTER CLONE
      loadTrialData();
      navigate(`/admin/surveys/${clonedSurvey.data.id}/edit`);
    } catch (error: any) {
      showNotification(error.message || "Failed to clone survey", "error");
    }
  };

  const handlePublishSurvey = async (surveyId: string) => {
    try {
      const publishedSurvey = await SurveyAPI.publishSurvey(surveyId);
      setState((prev) => ({
        ...prev,
        surveys: prev.surveys.map((survey) =>
          survey.id === surveyId ? { ...survey, status: "active" } : survey
        ),
      }));
      showNotification("Survey published successfully", "success");
    } catch (error: any) {
      showNotification(error.message || "Failed to publish survey", "error");
    }
  };


  // ✅ Loading state (enhanced from attached file)
  if (state.loading && state.surveys.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <p className="mt-4 text-slate-700 font-medium">Loading surveys...</p>
          <p className="mt-2 text-sm text-slate-500">Fetching your survey data from {organization?.name}</p>
        </div>
      </div>
    );
  }

  // ✅ Error state (enhanced from attached file)
  if (state.error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DocumentTextIcon className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Failed to load surveys</h3>
          <p className="text-red-600 mb-6 bg-red-50 p-3 rounded-lg border border-red-200">{state.error}</p>
          <button
            onClick={() => loadSurveys()}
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
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Survey Management</h1>
              <p className="text-slate-600 mt-1">
                Create, manage, and analyze your surveys
              </p>
              
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => loadSurveys()}
                className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <ArrowPathIcon className="h-4 w-4 mr-2" />
                Refresh
              </button>
              {/* 🔥 ENHANCED CREATE SURVEY BUTTON WITH TRIAL LIMITS */}
              <button
                onClick={() => {
                  // Check trial limits before navigation
                  if (user?.role !== 'superAdmin' && state.usageLimits) {
                    const surveyUsage = state.usageLimits.usageTracking?.find((u: { metricType: string; }) => u.metricType === 'surveys');
                    if (surveyUsage && state.surveys.length >= surveyUsage.planLimit) {
                      setState(prev => ({ ...prev, showUpgradePrompt: true }));
                      return;
                    }
                  }
                  navigate("/admin/surveys/new");
                }}
                className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Create Survey
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* 🔥 TRIAL COMPONENTS */}
        <TrialBanner />
        <UsageProgress />
        
        {/* Search and Filters */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-6">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                {(["all", "active", "draft", "closed"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setState(prev => ({ ...prev, selectedTab: tab }))}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      state.selectedTab === tab
                        ? "bg-indigo-100 text-indigo-700"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-3">
                <select
                  value={state.sortBy}
                  onChange={(e) => setState(prev => ({ ...prev, sortBy: e.target.value as any }))}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="name">Name A-Z</option>
                  <option value="responses">Most Responses</option>
                </select>
              </div>
            </div>
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search surveys..."
                value={state.searchQuery}
                onChange={(e) => setState(prev => ({ ...prev, searchQuery: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Surveys Grid */}
        {state.loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-slate-600">Loading surveys...</span>
          </div>
        ) : state.error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p className="text-red-800">{state.error}</p>
            <button
              onClick={() => loadSurveys()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredAndSortedSurveys.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <DocumentTextIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No surveys found</h3>
            <p className="text-slate-600 mb-6">
              {state.searchQuery
                ? "Try adjusting your search terms or filters."
                : "Get started by creating your first survey."}
            </p>
            {!state.searchQuery && (
              <button
                onClick={() => {
                  // Check trial limits before navigation
                  if (user?.role !== 'superAdmin' && state.usageLimits) {
                    const surveyUsage = state.usageLimits.usageTracking?.find((u: { metricType: string; }) => u.metricType === 'surveys');
                    if (surveyUsage && state.surveys.length >= surveyUsage.planLimit) {
                      setState(prev => ({ ...prev, showUpgradePrompt: true }));
                      return;
                    }
                  }
                  navigate("/admin/surveys/new");
                }}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200"
              >
                <PlusIcon className="h-5 w-5 inline mr-2" />
                Create Your First Survey
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedSurveys.map((survey) => (
              <div
                key={survey.id}
                className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-2 line-clamp-2">
                        {survey.title}
                      </h3>
                      {survey.description && (
                        <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                          {survey.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        survey.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : survey.status === "draft"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {survey.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-slate-600 mb-4">
                    <div className="flex items-center">
                      <ChartBarIcon className="h-4 w-4 mr-1" />
                      <span>{survey._count?.responses || 0} responses</span>
                    </div>
                    <div className="flex items-center">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      <span>{new Date(survey.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/admin/surveys/${survey.id}/edit`)}
                        className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit Survey"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      {survey.status === "active" && (
                        <button
                          onClick={() => handleShareSurvey(survey)}
                          className="p-2 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Share Survey"
                        >
                          <ShareIcon className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleCloneSurvey(survey)}
                        className="p-2 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Clone Survey"
                      >
                        <ClipboardDocumentIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center space-x-2">
                      {survey.status === "draft" && (
                        <button
                          onClick={() => handlePublishSurvey(survey.id)}
                          className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-medium rounded-full hover:bg-emerald-200 transition-colors"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/admin/surveys/${survey.id}/responses`)}
                        className="px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded-full hover:bg-indigo-200 transition-colors"
                      >
                        View Results
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🔥 MODALS */}
      <UpgradePromptModal />

      {/* Share Modal */}
      {shareModal.isOpen && shareModal.survey && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center">
            <div className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>
            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-6 py-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Share Survey</h3>
                  <button
                    onClick={() => setShareModal({ isOpen: false, survey: null })}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <XMarkIcon className="h-5 w-5 text-slate-600" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-3">Share via Social Media</h4>
                    <div className="flex space-x-3">
                      <TwitterShareButton
                        url={`${window.location.origin}/survey/${shareModal.survey.slug}`}
                        title={`Please take our survey: ${shareModal.survey.title}`}
                        className="hover:scale-105 transition-transform"
                      >
                        <TwitterIcon size={40} round />
                      </TwitterShareButton>
                      <LinkedinShareButton
                        url={`${window.location.origin}/survey/${shareModal.survey.slug}`}
                        title={shareModal.survey.title}
                        summary={shareModal.survey.description || "Your feedback is important to us"}
                        className="hover:scale-105 transition-transform"
                      >
                        <LinkedinIcon size={40} round />
                      </LinkedinShareButton>
                      <WhatsappShareButton
                        url={`${window.location.origin}/survey/${shareModal.survey.slug}`}
                        title={`Please take our survey: ${shareModal.survey.title}`}
                        className="hover:scale-105 transition-transform"
                      >
                        <WhatsappIcon size={40} round />
                      </WhatsappShareButton>
                      <TelegramShareButton
                        url={`${window.location.origin}/survey/${shareModal.survey.slug}`}
                        title={`Please take our survey: ${shareModal.survey.title}`}
                        className="hover:scale-105 transition-transform"
                      >
                        <TelegramIcon size={40} round />
                      </TelegramShareButton>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-900 mb-3">Share via Direct Methods</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => shareViaEmail(shareModal.survey!)}
                        className="flex items-center justify-center px-4 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <EnvelopeIcon className="h-5 w-5 mr-2 text-slate-600" />
                        <span className="text-sm font-medium text-slate-700">Email</span>
                      </button>
                      <button
                        onClick={() => shareViaLink(shareModal.survey!)}
                        className="flex items-center justify-center px-4 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <LinkIcon className="h-5 w-5 mr-2 text-slate-600" />
                        <span className="text-sm font-medium text-slate-700">
                          {state.copiedSurveyId === shareModal.survey.id ? "Copied!" : "Copy Link"}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div>
                      <h4 className="text-lg font-semibold text-slate-900 mb-4">📱 QR Code Generator</h4>
                      
                      {/* QR Code Display */}
                      <div className="text-center mb-6">
                        <div className="inline-block p-6 bg-white border-2 border-slate-200 rounded-xl shadow-lg">
                          <QRCode
                            id={`qr-${shareModal.survey.id}`}
                            value={`${window.location.origin}/survey/${shareModal.survey.slug}`}
                            size={qrCustomization.size}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                            fgColor={qrCustomization.fgColor}
                            bgColor={qrCustomization.bgColor}
                            level={qrCustomization.level}
                            // includeMargin={qrCustomization.includeMargin}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-3">Scan with any QR code reader</p>
                      </div>

                      {/* ✅ QR CUSTOMIZATION CONTROLS */}
                      <div className="space-y-4 bg-slate-50 p-4 rounded-lg">
                        <h5 className="font-medium text-slate-900 flex items-center">
                          <Cog6ToothIcon className="h-4 w-4 mr-2" />
                          Customize QR Code
                        </h5>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Size</label>
                            <input
                              type="range"
                              min="150"
                              max="400"
                              value={qrCustomization.size}
                              onChange={(e) => setQRCustomization(prev => ({ ...prev, size: parseInt(e.target.value) }))}
                              className="w-full"
                            />
                            <span className="text-xs text-slate-500">{qrCustomization.size}px</span>
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Error Correction</label>
                            <select
                              value={qrCustomization.level}
                              onChange={(e) => setQRCustomization(prev => ({ ...prev, level: e.target.value as any }))}
                              className="w-full text-xs border border-slate-300 rounded px-2 py-1"
                            >
                              <option value="L">Low (7%)</option>
                              <option value="M">Medium (15%)</option>
                              <option value="Q">Quartile (25%)</option>
                              <option value="H">High (30%)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center">
                              <SwatchIcon className="h-3 w-3 mr-1" />
                              Foreground Color
                            </label>
                            <input
                              type="color"
                              value={qrCustomization.fgColor}
                              onChange={(e) => setQRCustomization(prev => ({ ...prev, fgColor: e.target.value }))}
                              className="w-full h-8 border border-slate-300 rounded"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1 flex items-center">
                              <SwatchIcon className="h-3 w-3 mr-1" />
                              Background Color
                            </label>
                            <input
                              type="color"
                              value={qrCustomization.bgColor}
                              onChange={(e) => setQRCustomization(prev => ({ ...prev, bgColor: e.target.value }))}
                              className="w-full h-8 border border-slate-300 rounded"
                            />
                          </div>
                        </div>

                        <div className="flex items-center">
                          <input
                            id="include-margin"
                            type="checkbox"
                            checked={qrCustomization.includeMargin}
                            onChange={(e) => setQRCustomization(prev => ({ ...prev, includeMargin: e.target.checked }))}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                          />
                          <label htmlFor="include-margin" className="ml-2 text-xs text-slate-700">
                            Include margin
                          </label>
                        </div>

                        <button
                          onClick={() => downloadCustomQRCode(shareModal.survey!)}
                          className="w-full flex items-center justify-center p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200"
                        >
                          <QrCodeIcon className="h-4 w-4 mr-2" />
                          Download Custom QR Code
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ✅ Survey URL Display */}
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-sm font-semibold text-slate-900 mb-3">🔗 Survey URL</p>
                  <div className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <code className="text-sm text-slate-600 flex-1 truncate font-mono">
                      {`${window.location.origin}/survey/${shareModal.survey.slug}`}
                    </code>
                    <button
                      onClick={() => shareViaLink(shareModal.survey!)}
                      className="ml-2 p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-md hover:bg-slate-200"
                      title="Copy URL"
                    >
                      <ClipboardDocumentIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SurveyManagement;
