// src/App.tsx - Simplified & Focused Version
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ✅ Context & Auth
import { AuthProvider, useAuth } from "./context/AuthContext";

// ✅ NGO Admin Pages (Main Focus)
import AdminDashboard from "./pages/admin/Dashboard";
import SurveyManagement from "./pages/admin/SurveyManagement";
import SurveyBuilderContainer from "./components/survey-builder/SurveyBuilderContainer";

// ✅ Super Admin Pages (Keep as-is per your request)
import SuperAdminDashboard from "./pages/superadmin/Dashboard";

// ✅ Demo/Testing Components
import SurveyRenderer from "./components/survey-builder/SurveyRenderer";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import { initializeSurveyJSLicense } from "./config/surveyjs-license";
import AdminLayout from "./layouts/AdminLayout";
import TeamManagement from "./pages/TeamManagement";
import PublicSurveyPage from "./pages/public/PublicSurveyPage";
import SurveyResponses from "./pages/admin/SurveyResponse";
import SurveyPreview from "./pages/admin/SurveyPreview";
import SurveyAnalytics from "./pages/admin/SurveyAnalytics";
import HomePage from "./pages/HomePage";
import Settings from "./pages/admin/Settings";
import Analytics from "./pages/admin/Analytics";
import SuperAdminLayout from "./layouts/SuperAdminLayout";
import OrganizationsManagement from "./pages/superadmin/OrganizationsManagement";
import UsersManagement from "./pages/superadmin/UsersManagement";
import SystemAnalytics from "./pages/superadmin/SystemAnalytics";
import PlansManagement from "./pages/superadmin/PlansManagement";
import SystemSettings from "./pages/superadmin/SystemSettings";
import APIManagement from "./pages/superadmin/APIManagement";
import AuthCallback from "./components/auth/AuthCallback";
import AcceptInvite from "./pages/AcceptInvite";
import Templates from "./pages/admin/Templates";
import Library from "./pages/admin/Library";
import Upgrade from "./pages/admin/Upgrade";
import Checkout from "./pages/admin/Checkout";
import { NotificationProvider } from "./context/NotificationContext";

// ✅ Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center">
          <h1 className="text-2xl text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">
            Your role ({user.role}) doesn't have access to this page.
          </p>
          <button
            onClick={() => window.history.back()}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// ✅ Landing/Demo Page for Testing
const LandingPage = () => {
  return <HomePage />;
};

// ✅ Main App Component - Simplified Structure
const App = () => {
  useEffect(() => {
    initializeSurveyJSLicense();
  }, []);

  return (
    <AuthProvider>
      <NotificationProvider>
      <Router>
        <Routes>
          {/* ✅ Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/accept-invite/:token" element={<AcceptInvite />} />
          {/* ✅ Demo Routes (No authentication required) */}
          <Route
            path="/demo/survey-builder"
            element={<SurveyBuilderContainer />}
          />
          <Route
            path="/demo/survey-preview"
            element={
              <SurveyRenderer surveyId="demo" preview={true} demoMode={true} />
            }
          />
          <Route path="/survey/:slug" element={<PublicSurveyPage />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "viewer"]}>
                <AdminLayout>
                  <Routes>
                    <Route index element={<AdminDashboard />} />
                    <Route path="surveys" element={<SurveyManagement />} />
                    <Route
                      path="surveys/new"
                      element={<SurveyBuilderContainer />}
                    />
                    <Route
                      path="surveys/:id/edit"
                      element={<SurveyBuilderContainer />}
                    />

                    {/* ✅ ADD THESE MISSING ROUTES */}
                    <Route
                      path="surveys/:id/responses"
                      element={<SurveyResponses />}
                    />
                    <Route
                      path="surveys/:id/preview"
                      element={<SurveyPreview />}
                    />
                    <Route
                      path="surveys/:id/analytics"
                      element={<SurveyAnalytics />}
                    />
                    <Route path="templates" element={<Templates />} />
                    <Route path="library" element={<Library />} />
                    <Route path="checkout" element={<Checkout />} />
                    <Route path="team" element={<TeamManagement />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="upgrade" element={<Upgrade />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* ✅ Survey Editor Routes */}
          <Route
            path="/editor/*"
            element={
              <ProtectedRoute allowedRoles={["editor"]}>
                <AdminLayout>
                  <Routes>
                    <Route
                      index
                      element={
                        <div className="p-6">
                          <h1 className="text-2xl font-bold">
                            Survey Editor Dashboard
                          </h1>
                          <p>Access to survey creation and editing tools.</p>
                        </div>
                      }
                    />
                    <Route path="surveys" element={<SurveyManagement />} />
                    <Route
                      path="surveys/new"
                      element={<SurveyBuilderContainer />}
                    />
                    <Route
                      path="surveys/:id/edit"
                      element={<SurveyBuilderContainer />}
                    />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* ✅ Viewer Routes */}
          <Route
            path="/viewer/*"
            element={
              <ProtectedRoute allowedRoles={["viewer"]}>
                <AdminLayout>
                  <Routes>
                    <Route
                      index
                      element={
                        <div className="p-6">
                          <h1 className="text-2xl font-bold">
                            Viewer Dashboard
                          </h1>
                          <p>Read-only access to surveys and responses.</p>
                        </div>
                      }
                    />
                    <Route path="surveys" element={<SurveyManagement />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* ✅ Super Admin Routes (Keep as-is) */}
          <Route
            path="/super-admin/*"
            element={
              <ProtectedRoute allowedRoles={["superAdmin"]}>
                <SuperAdminLayout>
                  {" "}
                  {/* ✅ USE PROPER LAYOUT */}
                  <Routes>
                    <Route index element={<SuperAdminDashboard />} />
                    <Route
                      path="organizations"
                      element={<OrganizationsManagement />}
                    />
                    <Route path="users" element={<UsersManagement />} />
                    <Route path="analytics" element={<SystemAnalytics />} />
                    <Route path="plans" element={<PlansManagement />} />
                    <Route path="settings" element={<SystemSettings />} />
                    <Route path="api" element={<APIManagement />} />
                  </Routes>
                </SuperAdminLayout>
              </ProtectedRoute>
            }
          />
          {/* ✅ Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;
