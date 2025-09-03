// src/pages/admin/Settings.tsx - SUBSCRIPTION-INTEGRATED VERSION
import {
  ArrowPathIcon,
  BellIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  CheckIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  UserIcon,
  CalendarIcon,
  DocumentTextIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import settingsAPI, {
  NotificationSettings,
  OrganizationSettings,
  SecuritySettings,
} from "../../api/settingsAPI";
import stripeService from "../../api/stripeService";
import { useAuth } from "../../context/AuthContext";

const Settings: React.FC = () => {
  const { user, organization, refreshAuth } = useAuth();
  const [activeTab, setActiveTab] = useState("organization");
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Settings State (existing)
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>({
    name: "",
    description: "",
    website: "",
    industry: "nonprofit",
    size: "10-50",
    timezone: "Asia/Kolkata",
    language: "en",
  });

  const navigate = useNavigate();

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>({
      emailNotifications: true,
      surveyResponses: true,
      weeklyReports: false,
      systemUpdates: true,
      marketingEmails: false,
    });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    sessionTimeout: 30,
    allowMultipleSessions: true,
    ipWhitelist: [],
  });

  // 🔥 NEW: Subscription State
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);

  // ✅ Load settings from real APIs (existing)
  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("🔧 Loading settings from real APIs...");

      // Load all settings in parallel
      const [orgResponse, notifResponse, securityResponse] = await Promise.all([
        settingsAPI.getOrganizationSettings(),
        settingsAPI.getNotificationSettings(),
        settingsAPI.getSecuritySettings(),
      ]);

      setOrgSettings(orgResponse.data);
      setNotificationSettings(notifResponse.data);
      setSecuritySettings(securityResponse.data);

      console.log("✅ Settings loaded successfully");
    } catch (err: any) {
      setError(err.message || "Failed to load settings");
      console.error("❌ Settings loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 NEW: Load Subscription Data
  const loadSubscriptionData = async () => {
    try {
      setSubscriptionLoading(true);
      console.log("🔧 Loading subscription data...");

      const response = await stripeService.getSubscriptionStatus();
      setSubscriptionData(response.data);

      console.log("✅ Subscription data loaded:", response.data);
    } catch (err: any) {
      console.error("❌ Subscription loading error:", err);
      // Don't show error for subscription - might be trial user
    } finally {
      setSubscriptionLoading(false);
    }
  };

  // ✅ Save Settings with real API calls (existing)
  const handleSaveSettings = async (settingsType: string) => {
    try {
      setSaveLoading(true);
      setError(null);

      console.log(`💾 Saving ${settingsType} settings to real API...`);

      let response;
      switch (settingsType) {
        case "Organization":
          response = await settingsAPI.updateOrganizationSettings(orgSettings);
          break;
        case "Notification":
          response = await settingsAPI.updateNotificationSettings(
            notificationSettings
          );
          break;
        case "Security":
          response = await settingsAPI.updateSecuritySettings(securitySettings);
          break;
        default:
          throw new Error("Unknown settings type");
      }

      showNotification(response.message, "success");
    } catch (error: any) {
      showNotification(error.message || "Failed to save settings", "error");
    } finally {
      setSaveLoading(false);
    }
  };

  // 🔥 NEW: Billing Actions
  const handleManageBilling = async () => {
    try {
      console.log("🔧 Opening billing portal...");
      const response = await stripeService.createBillingPortalSession();
      window.open(response.data.url, '_blank');
    } catch (error: any) {
      showNotification(error.message || "Failed to open billing portal", "error");
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm("Are you sure you want to cancel your subscription? You'll lose access to premium features.")) {
      return;
    }

    try {
      await stripeService.cancelSubscription(false); // Cancel at period end
      showNotification("Subscription cancelled. You'll retain access until the end of your billing period.", "info");
      await loadSubscriptionData();
      await refreshAuth();
    } catch (error: any) {
      showNotification(error.message || "Failed to cancel subscription", "error");
    }
  };

  // ✅ Load settings on mount
  useEffect(() => {
    loadSettings();
    loadSubscriptionData();
  }, []);

  // ✅ Notification helper (existing)
  const showNotification = (
    message: string,
    type: "success" | "error" | "info"
  ) => {
    const colors = {
      success: "#10B981",
      error: "#EF4444",
      info: "#3B82F6",
    };

    const toast = document.createElement("div");
    toast.style.cssText = `
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      background: ${colors[type]}; color: white; padding: 12px 16px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px; max-width: 300px;
      transform: translateX(100%); transition: transform 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => (toast.style.transform = "translateX(0)"), 100);
    setTimeout(() => {
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.parentNode?.removeChild(toast), 300);
    }, 4000);
  };

  // ✅ Get Subscription Status
  const getSubscriptionStatus = () => {
    if (!organization) return { status: 'loading', plan: 'Unknown' };

    const isTrialActive = organization.isTrialActive && !organization.hasTrialExpired;
    const hasActiveSubscription = organization.subscriptionStatus === 'active';

    if (hasActiveSubscription) {
      return {
        status: 'active',
        plan: organization.currentPlanLevel || 'Professional',
        nextBilling: organization.nextBillingDate,
        amount: subscriptionData?.organization?.lastPaymentAmount || 0
      };
    } else if (isTrialActive) {
      return {
        status: 'trial',
        plan: 'Trial',
        daysRemaining: organization.trialDaysRemaining || 0
      };
    } else {
      return {
        status: 'expired',
        plan: 'Free'
      };
    }
  };

  // ✅ Tab Navigation (existing)
  const tabs = [
    { id: "organization", name: "Organization", icon: BuildingOfficeIcon },
    { id: "notifications", name: "Notifications", icon: BellIcon },
    { id: "security", name: "Security", icon: ShieldCheckIcon },
    { id: "billing", name: "Billing & Plan", icon: CreditCardIcon },
    { id: "integrations", name: "Integrations", icon: GlobeAltIcon },
  ];

  // ✅ Loading state (existing)
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <div className="p-2 rounded-lg bg-gradient-to-r from-gray-500 to-gray-600 mr-3">
                  <UserIcon className="h-6 w-6 text-white" />
                </div>
                Settings
              </h1>
              <p className="text-gray-600 mt-1">Loading your settings...</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading Settings from API...</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Error state (existing)
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
              <p className="text-red-600 mt-1">Failed to load settings</p>
            </div>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center m-6">
          <ExclamationTriangleIcon className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-700 text-lg font-medium mb-2">
            Failed to load settings
          </p>
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={loadSettings}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const subscriptionStatus = getSubscriptionStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* ✅ Enhanced Header (existing) */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <div className="p-2 rounded-lg bg-gradient-to-r from-gray-500 to-gray-600 mr-3">
                <UserIcon className="h-6 w-6 text-white" />
              </div>
              Settings
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your organization settings and preferences • Real API
              Integration
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                loadSettings();
                loadSubscriptionData();
              }}
              disabled={loading}
              className="flex items-center px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <ArrowPathIcon
                className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <span className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* ✅ Sidebar Navigation (existing) */}
        <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <nav className="p-4 space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-indigo-50 text-indigo-600 border border-indigo-200"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ✅ Main Content */}
        <div className="flex-1 p-6">
          {/* ✅ Organization Tab (existing - keep as is) */}
          {activeTab === "organization" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <BuildingOfficeIcon className="h-5 w-5 mr-2 text-indigo-600" />
                  Organization Details • Real API Connected
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Organization Name
                    </label>
                    <input
                      type="text"
                      value={orgSettings.name}
                      onChange={(e) =>
                        setOrgSettings((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Website
                    </label>
                    <input
                      type="url"
                      value={orgSettings.website}
                      onChange={(e) =>
                        setOrgSettings((prev) => ({
                          ...prev,
                          website: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="https://yourorganization.com"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={orgSettings.description}
                      onChange={(e) =>
                        setOrgSettings((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Tell us about your organization..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Industry
                    </label>
                    <select
                      value={orgSettings.industry}
                      onChange={(e) =>
                        setOrgSettings((prev) => ({
                          ...prev,
                          industry: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="nonprofit">Non-Profit</option>
                      <option value="education">Education</option>
                      <option value="healthcare">Healthcare</option>
                      <option value="technology">Technology</option>
                      <option value="government">Government</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Organization Size
                    </label>
                    <select
                      value={orgSettings.size}
                      onChange={(e) =>
                        setOrgSettings((prev) => ({
                          ...prev,
                          size: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value="1-10">1-10 employees</option>
                      <option value="10-50">10-50 employees</option>
                      <option value="50-200">50-200 employees</option>
                      <option value="200-1000">200-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSaveSettings("Organization")}
                    disabled={saveLoading}
                    className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {saveLoading ? (
                      <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="h-4 w-4 mr-2" />
                    )}
                    {saveLoading ? "Saving to API..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ✅ Notifications Tab (existing - keep as is) */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <BellIcon className="h-5 w-5 mr-2 text-indigo-600" />
                  Notification Preferences • Real API Connected
                </h2>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Email Notifications
                      </p>
                      <p className="text-sm text-gray-600">
                        Receive general email notifications
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.emailNotifications}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({
                            ...prev,
                            emailNotifications: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Survey Responses
                      </p>
                      <p className="text-sm text-gray-600">
                        Get notified when someone responds to your surveys
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.surveyResponses}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({
                            ...prev,
                            surveyResponses: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Weekly Reports
                      </p>
                      <p className="text-sm text-gray-600">
                        Receive weekly summary reports
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.weeklyReports}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({
                            ...prev,
                            weeklyReports: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        System Updates
                      </p>
                      <p className="text-sm text-gray-600">
                        Important system updates and maintenance notices
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationSettings.systemUpdates}
                        onChange={(e) =>
                          setNotificationSettings((prev) => ({
                            ...prev,
                            systemUpdates: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSaveSettings("Notification")}
                    disabled={saveLoading}
                    className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {saveLoading ? (
                      <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="h-4 w-4 mr-2" />
                    )}
                    {saveLoading ? "Saving to API..." : "Save Preferences"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ✅ Security Tab (existing - keep as is) */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <ShieldCheckIcon className="h-5 w-5 mr-2 text-indigo-600" />
                  Security Settings • Real API Connected
                </h2>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Two-Factor Authentication
                      </p>
                      <p className="text-sm text-gray-600">
                        Add an extra layer of security to your account
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securitySettings.twoFactorEnabled}
                        onChange={(e) =>
                          setSecuritySettings((prev) => ({
                            ...prev,
                            twoFactorEnabled: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Session Timeout (minutes)
                    </label>
                    <select
                      value={securitySettings.sessionTimeout}
                      onChange={(e) =>
                        setSecuritySettings((prev) => ({
                          ...prev,
                          sessionTimeout: parseInt(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={120}>2 hours</option>
                      <option value={480}>8 hours</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">
                        Allow Multiple Sessions
                      </p>
                      <p className="text-sm text-gray-600">
                        Allow login from multiple devices simultaneously
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securitySettings.allowMultipleSessions}
                        onChange={(e) =>
                          setSecuritySettings((prev) => ({
                            ...prev,
                            allowMultipleSessions: e.target.checked,
                          }))
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    onClick={() => handleSaveSettings("Security")}
                    disabled={saveLoading}
                    className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {saveLoading ? (
                      <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircleIcon className="h-4 w-4 mr-2" />
                    )}
                    {saveLoading ? "Saving to API..." : "Update Security"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 🔥 UPDATED: Billing Tab with Real Subscription Data */}
          {activeTab === "billing" && (
            <div className="space-y-8">
              {/* Current Plan Status */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <CreditCardIcon className="h-6 w-6 mr-3 text-indigo-600" />
                  Billing & Subscription • Real Data
                </h2>

                {subscriptionLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <span className="ml-3 text-gray-600">Loading subscription data...</span>
                  </div>
                ) : (
                  <>
                    {/* Current Plan Card */}
                    <div className={`border rounded-xl p-6 mb-8 ${
                      subscriptionStatus.status === 'active' 
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                        : subscriptionStatus.status === 'trial'
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                        : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center mb-2">
                            <h3 className={`text-xl font-bold ${
                              subscriptionStatus.status === 'active' ? 'text-green-900' :
                              subscriptionStatus.status === 'trial' ? 'text-blue-900' :
                              'text-gray-900'
                            }`}>
                              {subscriptionStatus.plan} Plan
                            </h3>
                            <span className={`ml-3 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                              subscriptionStatus.status === 'active' 
                                ? 'bg-green-100 text-green-800'
                                : subscriptionStatus.status === 'trial'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {subscriptionStatus.status === 'active' ? 'Active Subscription' :
                               subscriptionStatus.status === 'trial' ? 'Trial Active' :
                               'Expired'}
                            </span>
                          </div>
                          
                          {subscriptionStatus.status === 'trial' && (
                            <p className="text-blue-700 mb-2">
                              🎯 {subscriptionStatus.daysRemaining} days remaining in trial
                            </p>
                          )}
                          
                          {subscriptionStatus.status === 'active' && (
                            <p className="text-green-700 mb-2">
                              ✅ All premium features unlocked
                            </p>
                          )}

                          <div className="flex items-center text-sm text-gray-600">
                            <CheckIcon className="h-4 w-4 mr-2" />
                            <span>
                              {subscriptionStatus.status === 'active' 
                                ? 'Premium features • Advanced analytics • Team collaboration'
                                : subscriptionStatus.status === 'trial'
                                ? '14-day trial • All features included • No credit card required'
                                : 'Basic features only'
                              }
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          {subscriptionStatus.status === 'active' && (
                            <>
                              <p className="text-3xl font-bold text-green-900">
                                ${subscriptionStatus.amount || 0}
                              </p>
                              <p className="text-green-700 text-lg">per year</p>
                            </>
                          )}
                          {subscriptionStatus.status === 'trial' && (
                            <>
                              <p className="text-3xl font-bold text-blue-900">$0</p>
                              <p className="text-blue-700 text-lg">trial period</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Subscription Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                      {subscriptionStatus.status === 'active' && (
                        <>
                          <button
                            onClick={handleManageBilling}
                            className="flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            <CreditCardIcon className="h-5 w-5 mr-2" />
                            Manage Billing
                          </button>
                          <button
                            onClick={() => navigate('/admin/upgrade')}
                            className="flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <ArrowPathIcon className="h-5 w-5 mr-2" />
                            Change Plan
                          </button>
                          <button
                            onClick={handleCancelSubscription}
                            className="flex items-center justify-center px-4 py-3 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <XMarkIcon className="h-5 w-5 mr-2" />
                            Cancel Plan
                          </button>
                        </>
                      )}

                      {subscriptionStatus.status === 'trial' && (
                        <>
                          <button
                            onClick={() => navigate('/admin/upgrade')}
                            className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all col-span-1 md:col-span-2"
                          >
                            <CreditCardIcon className="h-5 w-5 mr-2" />
                            Upgrade to Premium
                          </button>
                          <button
                            onClick={() => loadSubscriptionData()}
                            className="flex items-center justify-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            <ArrowPathIcon className="h-5 w-5 mr-2" />
                            Refresh Status
                          </button>
                        </>
                      )}

                      {subscriptionStatus.status === 'expired' && (
                        <button
                          onClick={() => navigate('/admin/upgrade')}
                          className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all col-span-1 md:col-span-3"
                        >
                          <CreditCardIcon className="h-5 w-5 mr-2" />
                          Reactivate Subscription
                        </button>
                      )}
                    </div>

                    {/* Billing Information */}
                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Billing Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Current Plan
                          </p>
                          <p className="text-gray-900 font-medium">{subscriptionStatus.plan}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Status
                          </p>
                          <p className={`font-medium ${
                            subscriptionStatus.status === 'active' ? 'text-green-600' :
                            subscriptionStatus.status === 'trial' ? 'text-blue-600' :
                            'text-red-600'
                          }`}>
                            {subscriptionStatus.status === 'active' ? 'Active' :
                             subscriptionStatus.status === 'trial' ? 'Trial Active' :
                             'Expired'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            {subscriptionStatus.status === 'active' ? 'Next Billing Date' : 'Trial End Date'}
                          </p>
                          <p className="text-gray-900">
                            {subscriptionStatus.status === 'active' 
                              ? (subscriptionStatus.nextBilling ? new Date(subscriptionStatus.nextBilling).toLocaleDateString() : 'Not available')
                              : subscriptionStatus.status === 'trial'
                              ? (organization?.trialEndDate ? new Date(organization.trialEndDate).toLocaleDateString() : 'Not available')
                              : 'No billing scheduled'
                            }
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Payment Method
                          </p>
                          <p className={`${
                            subscriptionStatus.status === 'active' ? 'text-gray-900' : 'text-gray-500'
                          }`}>
                            {subscriptionStatus.status === 'active' 
                              ? 'Card on file' 
                              : 'No payment method'
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Usage Summary */}
                    <div className="bg-blue-50 rounded-xl p-6 mt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Current Usage
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {organization?.currentSurveyCount || 0}
                          </div>
                          <div className="text-sm text-gray-600">Surveys Created</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {organization?.currentResponseCount || 0}
                          </div>
                          <div className="text-sm text-gray-600">Total Responses</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {organization?.currentUserCount || 1}
                          </div>
                          <div className="text-sm text-gray-600">Team Members</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {Math.round((Number(organization?.currentStorageUsed) || 0) / 1024 / 1024)}MB
                          </div>
                          <div className="text-sm text-gray-600">Storage Used</div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ✅ Integrations Tab (existing - keep as is) */}
          {activeTab === "integrations" && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <GlobeAltIcon className="h-5 w-5 mr-2 text-indigo-600" />
                  Integrations • Real API Connected
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-6 text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                      <span className="text-blue-600 font-bold">Z</span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">Zapier</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Connect with 3,000+ apps
                    </p>
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                      Coming Soon
                    </button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-6 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                      <span className="text-green-600 font-bold">S</span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">Slack</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Get notifications in Slack
                    </p>
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                      Coming Soon
                    </button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-6 text-center">
                    <div className="w-12 h-12 bg-red-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                      <span className="text-red-600 font-bold">G</span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Google Sheets
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Export data automatically
                    </p>
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                      Coming Soon
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
