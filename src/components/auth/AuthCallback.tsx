// File: src/components/auth/AuthCallback.tsx - ADD USER_NOT_FOUND HANDLING
import { SparklesIcon, ExclamationTriangleIcon, UserPlusIcon } from "@heroicons/react/24/outline";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

const AuthCallback: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithGoogle, registerWithGoogle } = useAuth();
  const [status, setStatus] = useState('processing');
  const [errorMessage, setErrorMessage] = useState('');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        setStatus('processing');
        
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        if (session) {
          const mode = searchParams.get('mode');
          const userEmail = session.user.email;
          setUserEmail(userEmail || '');
          
          if (mode === 'register') {
            // ✅ REGISTRATION FLOW
            try {
              await registerWithGoogle(session);
              console.log('✅ Google registration successful');
              setStatus('success');
              
              setTimeout(() => {
                const user = JSON.parse(localStorage.getItem('authUser') || '{}');
                const roleRedirects = {
                  superAdmin: '/super-admin',
                  admin: '/admin',
                  editor: '/editor',
                  viewer: '/viewer'
                };
                
                const redirectPath = roleRedirects[user.role as keyof typeof roleRedirects] || '/admin';
                navigate(redirectPath);
              }, 1500);
              
            } catch (registrationError: any) {
              if (registrationError.message === 'ACCOUNT_EXISTS') {
                console.log('🔄 Account exists during registration, trying login...');
                setStatus('account_exists');
                
                setTimeout(async () => {
                  try {
                    await loginWithGoogle(session);
                    console.log('✅ Automatic Google login successful');
                    setStatus('success');
                    
                    setTimeout(() => {
                      const user = JSON.parse(localStorage.getItem('authUser') || '{}');
                      const roleRedirects = {
                        superAdmin: '/super-admin',
                        admin: '/admin',
                        editor: '/editor',
                        viewer: '/viewer'
                      };
                      
                      const redirectPath = roleRedirects[user.role as keyof typeof roleRedirects] || '/admin';
                      navigate(redirectPath);
                    }, 1500);
                    
                  } catch (loginError: any) {
                    console.error('❌ Automatic login failed:', loginError);
                    setStatus('error');
                    setErrorMessage('Unable to sign you in. Please try manually.');
                    
                    setTimeout(() => {
                      navigate('/login?error=auto_login_failed&email=' + encodeURIComponent(userEmail || ''));
                    }, 3000);
                  }
                }, 2000);
                
              } else {
                throw registrationError;
              }
            }
            
          } else {
            // ✅ LOGIN FLOW - Handle USER_NOT_FOUND
            try {
              await loginWithGoogle(session);
              console.log('✅ Google login successful');
              setStatus('success');
              
              setTimeout(() => {
                const user = JSON.parse(localStorage.getItem('authUser') || '{}');
                const roleRedirects = {
                  superAdmin: '/super-admin',
                  admin: '/admin',
                  editor: '/editor',
                  viewer: '/viewer'
                };
                
                const redirectPath = roleRedirects[user.role as keyof typeof roleRedirects] || '/admin';
                navigate(redirectPath);
              }, 1000);
              
            } catch (loginError: any) {
              // ✅ HANDLE USER_NOT_FOUND - Redirect to Register
              if (loginError.message === 'USER_NOT_FOUND') {
                console.log('🔄 User not found during login, redirecting to register...');
                setStatus('redirect_to_register');
                
                setTimeout(() => {
                  // ✅ REDIRECT TO REGISTER WITH GOOGLE DATA
                  navigate(`/register?google_redirect=true&email=${encodeURIComponent(userEmail || '')}`);
                }, 2500);
                
                return;
              }
              
              throw loginError;
            }
          }
          
        } else {
          throw new Error('No authentication session found');
        }
      } catch (error: any) {
        console.error('Auth callback error:', error);
        setStatus('error');
        setErrorMessage(error.message || 'Authentication failed');
        
        setTimeout(() => {
          navigate('/login?error=google_auth_failed');
        }, 3000);
      }
    };

    handleAuthCallback();
  }, [navigate, loginWithGoogle, registerWithGoogle, searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
        <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg mb-6">
          <SparklesIcon className="h-8 w-8 text-white" />
        </div>
        
        {status === 'processing' && (
          <>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Setting up your account...</h2>
            <p className="text-gray-600">Please wait while we complete your Google sign-in.</p>
          </>
        )}
        
        {status === 'account_exists' && (
          <>
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome back!</h2>
            <p className="text-gray-600 mb-4">
              We found an existing account for <strong>{userEmail}</strong>
            </p>
            <p className="text-sm text-gray-500">Signing you in automatically...</p>
            <div className="animate-pulse mt-4">
              <div className="h-2 bg-indigo-200 rounded-full">
                <div className="h-2 bg-indigo-600 rounded-full animate-pulse" style={{width: '60%'}}></div>
              </div>
            </div>
          </>
        )}

        {/* ✅ NEW STATE: Redirect to Register */}
        {status === 'redirect_to_register' && (
          <>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlusIcon className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Account Setup Required</h2>
            <p className="text-gray-600 mb-4">
              No account found for <strong>{userEmail}</strong>
            </p>
            <p className="text-sm text-gray-500">Redirecting you to complete registration...</p>
            <div className="animate-pulse mt-4">
              <div className="h-2 bg-blue-200 rounded-full">
                <div className="h-2 bg-blue-600 rounded-full animate-pulse" style={{width: '70%'}}></div>
              </div>
            </div>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to EZSurveys!</h2>
            <p className="text-gray-600">Your account is ready. Redirecting to your dashboard...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Failed</h2>
            <p className="text-gray-600 mb-4">{errorMessage}</p>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/login')}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Try Login
              </button>
              <button
                onClick={() => navigate('/register')}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Register
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;
