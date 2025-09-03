// hooks/usePaymentSuccessHandler.ts - ENSURE THIS EXISTS
import { useEffect, useCallback, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../api/authService';
import toast from 'react-hot-toast';
import { forceLogout } from '../utils/forceLogout';

export const usePaymentSuccessHandler = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');

  const handlePaymentSuccess = useCallback(async (sessionId: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setPaymentStatus('processing');

    console.log('🎉 PAYMENT SUCCESS HANDLER TRIGGERED:', sessionId); // ✅ DEBUG LOG

    try {
      // Step 1: Show processing message
      toast.success('🎉 Payment successful! Processing your upgrade...', { 
        duration: 4000,
        position: 'top-center'
      });

      // Step 2: Backend payment processing
      console.log('🔄 Processing payment on backend...'); // ✅ DEBUG LOG
      await authService.handlePaymentSuccess({ session_id: sessionId });
      
      // Step 3: Wait for processing
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Step 4: Show logout message
      toast.success(
        '🎉 Thank you for purchasing the Professional plan!\n\n' +
        '✨ Your account has been upgraded successfully.\n' +
        '🔄 Logging out for plan activation...',
        { 
          duration: 4000,
          position: 'top-center'
        }
      );

      // Step 5: Clear URL parameters
      console.log('🧹 Clearing URL parameters...'); // ✅ DEBUG LOG
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      setSearchParams(new URLSearchParams());

      // Step 6: Wait and logout
      setTimeout(() => {
        console.log('🚪 LOGGING OUT USER NOW...'); // ✅ DEBUG LOG
        forceLogout('Professional plan activated! Please log in.');
        // Force logout
        logout({ silent: false, showMessage: false });
        
        // Force navigation
        setTimeout(() => {
          console.log('🔄 NAVIGATING TO LOGIN...'); // ✅ DEBUG LOG
          navigate('/login', { 
            state: { 
              message: '🎉 Professional plan activated! Please log in to access your new features.',
              type: 'success',
              paymentSuccess: true
            },
            replace: true
          });
        }, 1000);

      }, 2000);

      setPaymentStatus('success');

    } catch (error: any) {
      console.error('❌ Payment success handling failed:', error);
      setPaymentStatus('error');
      
      // Even on error, logout
      setTimeout(() => {
        console.log('🚪 FORCE LOGOUT DUE TO ERROR...');
        logout({ silent: false });
        navigate('/login', { 
          state: { 
            message: 'Payment successful! Please log in again to activate your Professional plan.',
            type: 'success'
          },
          replace: true
        });
      }, 3000);
      
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, logout, navigate, setSearchParams]);

  // Auto-detect payment success
  useEffect(() => {
    console.log('🔍 CHECKING URL PARAMS...', { 
      payment: searchParams.get('payment'),
      sessionId: searchParams.get('session_id'),
      isProcessing,
      paymentStatus
    }); // ✅ DEBUG LOG

    const payment = searchParams.get('payment');
    const sessionId = searchParams.get('session_id');

    if (payment === 'success' && sessionId && !isProcessing && paymentStatus === 'idle') {
      console.log('🚀 PAYMENT SUCCESS DETECTED, STARTING HANDLER...'); // ✅ DEBUG LOG
      handlePaymentSuccess(sessionId);
    }
  }, [searchParams, handlePaymentSuccess, isProcessing, paymentStatus]);

  return { isProcessing, paymentStatus };
};
