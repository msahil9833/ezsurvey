import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  CreditCardIcon, 
  ShieldCheckIcon, 
  ArrowLeftIcon, 
  ExclamationTriangleIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import stripeService, { CreateCheckoutSessionRequest } from '../../api/stripeService';
import subscriptionService, { SubscriptionPlan } from '../../api/subscriptionService';

// ✅ UPDATED FALLBACK PRICE IDS - Match your database plan IDs
const STRIPE_PRICE_MAPPING = {
  'starter-monthly-2025': 'price_1Ro0ng4fZjxSxcnT49N23GVv',
  'starter-annual-2025': 'price_1Ro0ph4fZjxSxcnTnjEEbFma',
  'professional-monthly-2025': 'price_1Ro0o94fZjxSxcnTRIt60XTl',
  'professional-annual-2025': 'price_1Ro0q54fZjxSxcnTq4ZoQcD9',
  'enterprise-monthly-2025': 'price_1Ro0oO4fZjxSxcnTLCgXB1qX',
  'enterprise-annual-2025': 'price_1Ro0rS4fZjxSxcnTRe88CANK'
};

interface CheckoutError {
  message: string;
  code: string;
  retry?: boolean;
}

const Checkout: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, organization, token, isAuthenticated } = useAuth();

  // ✅ ENHANCED STATE MANAGEMENT
  const [loading, setLoading] = useState(false);
  const [plansLoading, setPlansLoading] = useState(true);
  const [error, setError] = useState<CheckoutError | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [validatingParams, setValidatingParams] = useState(true);

  // ✅ ENHANCED URL PARAMETER EXTRACTION
  const planParam = searchParams.get('plan') || 'professional';
  const cycleParam = searchParams.get('cycle') || 'monthly';
  const planIdParam = searchParams.get('planId');

  console.log('🔍 URL Parameters:', { planParam, cycleParam, planIdParam });

  // ✅ FIXED PARAMETER VALIDATION
  const validateParameters = () => {
    const validCycles = ['monthly', 'annual'];
    const validPlans = ['starter', 'professional', 'enterprise'];

    // ✅ EXTRACT ROOT PLAN NAME (handles professional-annual, starter-monthly, etc.)
    const rootPlan = planParam.includes('-') ? planParam.split('-')[0] : planParam;

    console.log('🔍 Validating parameters:', { 
      planParam, 
      rootPlan, 
      cycleParam, 
      validPlans, 
      validCycles 
    });

    if (!validCycles.includes(cycleParam)) {
      throw new Error(`Invalid billing cycle: ${cycleParam}. Must be monthly or annual.`);
    }

    if (!validPlans.includes(rootPlan)) {
      throw new Error(`Invalid plan: ${rootPlan}. Must be starter, professional, or enterprise.`);
    }

    console.log('✅ Parameters validated successfully');
    return true;
  };

  // ✅ LOAD DYNAMIC SUBSCRIPTION PLANS
  const loadSubscriptionPlans = async () => {
    try {
      setPlansLoading(true);
      console.log('🔄 Loading subscription plans for checkout...');

      const fetchedPlans = await subscriptionService.getPlans();
      setPlans(fetchedPlans);

      console.log('📋 Available plans:', fetchedPlans.map(p => ({ id: p.id, name: p.name, cycle: p.billingCycle })));

      // ✅ ENHANCED PLAN SELECTION LOGIC
      let targetPlan: SubscriptionPlan | null = null;

      // Priority 1: Use planIdParam if provided (exact match)
      if (planIdParam) {
        targetPlan = fetchedPlans.find(p => p.id === planIdParam) || null;
        console.log('🎯 Plan selection by ID:', { planIdParam, found: !!targetPlan });
      }

      // Priority 2: Use plan name + cycle combination
      if (!targetPlan) {
        const rootPlan = planParam.includes('-') ? planParam.split('-')[0] : planParam;
        targetPlan = fetchedPlans.find(p => 
          p.name === rootPlan && p.billingCycle === cycleParam
        ) || null;
        console.log('🎯 Plan selection by name+cycle:', { rootPlan, cycleParam, found: !!targetPlan });
      }

      // Priority 3: Fallback to first matching plan name
      if (!targetPlan) {
        const rootPlan = planParam.includes('-') ? planParam.split('-')[0] : planParam;
        targetPlan = fetchedPlans.find(p => p.name === rootPlan) || null;
        console.log('🎯 Plan selection fallback:', { rootPlan, found: !!targetPlan });
      }

      if (!targetPlan) {
        throw new Error(`Selected plan not found: ${planParam} (${cycleParam})`);
      }

      setSelectedPlan(targetPlan);
      console.log('✅ Selected plan loaded:', {
        id: targetPlan.id,
        name: targetPlan.displayName,
        price: targetPlan.price,
        cycle: targetPlan.billingCycle
      });

    } catch (err: any) {
      console.error('❌ Failed to load plans:', err);
      setError({
        message: err.message || 'Failed to load subscription plans',
        code: 'PLANS_LOAD_ERROR',
        retry: true
      });
    } finally {
      setPlansLoading(false);
    }
  };

  // ✅ AUTHENTICATION & PARAMETER VALIDATION
  useEffect(() => {
    const initializeCheckout = async () => {
      try {
        console.log('🚀 Initializing checkout...');

        // Check authentication
        if (!isAuthenticated || !token) {
          console.log('❌ Not authenticated, redirecting to login');
          navigate('/login', { 
            state: { from: window.location.pathname + window.location.search } 
          });
          return;
        }

        // Validate parameters
        validateParameters();
        setValidatingParams(false);

        // Load plans
        await loadSubscriptionPlans();

      } catch (err: any) {
        console.error('❌ Checkout initialization error:', err);
        setError({
          message: err.message || 'Invalid checkout parameters',
          code: 'INIT_ERROR',
          retry: false
        });
        setValidatingParams(false);
      }
    };

    initializeCheckout();
  }, [isAuthenticated, token, navigate, planParam, cycleParam, planIdParam]);

  // ✅ GET STRIPE PRICE ID FROM YOUR MAPPING
  const getStripePriceId = (): string => {
    if (!selectedPlan) {
      throw new Error('No plan selected');
    }

    // Use your database plan ID to get Stripe price ID
    const stripePrice = STRIPE_PRICE_MAPPING[selectedPlan.id as keyof typeof STRIPE_PRICE_MAPPING];
    
    if (!stripePrice) {
      console.error('❌ No Stripe price mapping found for plan ID:', selectedPlan.id);
      console.log('📋 Available mappings:', Object.keys(STRIPE_PRICE_MAPPING));
      throw new Error(`No Stripe price ID configured for ${selectedPlan.displayName}. Please contact support.`);
    }

    console.log('✅ Stripe price ID found:', { planId: selectedPlan.id, stripePrice });
    return stripePrice;
  };

  // ✅ ENHANCED CHECKOUT HANDLER
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (loading) return;
    
    setLoading(true);
    setError(null);

    try {
      console.log('🚀 Starting checkout process...');

      // Final validation checks
      if (!isAuthenticated || !token) {
        throw new Error('Authentication required. Please login again.');
      }

      if (!selectedPlan) {
        throw new Error('No plan selected. Please go back and select a plan.');
      }

      if (!organization) {
        throw new Error('Organization not found. Please contact support.');
      }

      // Get Stripe price ID
      const priceId = getStripePriceId();
      
      console.log('💳 Creating Stripe checkout session:', {
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        displayName: selectedPlan.displayName,
        price: selectedPlan.price,
        cycle: selectedPlan.billingCycle,
        priceId,
        organization: organization.name,
        user: user?.email
      });

      // Create checkout session
      const checkoutData: CreateCheckoutSessionRequest = {
        priceId,
        planId: selectedPlan.id, // ✅ Use database plan ID
        successUrl: `${window.location.origin}/admin/dashboard?session_id={CHECKOUT_SESSION_ID}&success=true&plan=${selectedPlan.name}`,
        cancelUrl: `${window.location.origin}/admin/upgrade?canceled=true&plan=${selectedPlan.name}`
      };

      const response = await stripeService.createCheckoutSession(checkoutData);

      // Handle response
      const checkoutUrl = response.data?.url || response.url;

      if (!checkoutUrl) {
        throw new Error('No checkout URL received from Stripe. Please try again.');
      }

      console.log('✅ Redirecting to Stripe Checkout:', checkoutUrl);
      
      // Redirect to Stripe
      window.location.href = checkoutUrl;
      
    } catch (err: any) {
      console.error('❌ Checkout error:', err);
      
      // Enhanced error handling
      let errorMessage = 'Something went wrong. Please try again.';
      let errorCode = 'CHECKOUT_ERROR';
      let retry = true;

      if (err.message?.includes('authentication') || err.message?.includes('login')) {
        errorMessage = 'Please login again to continue.';
        errorCode = 'AUTH_ERROR';
        retry = false;
        setTimeout(() => navigate('/login'), 2000);
      } else if (err.message?.includes('plan') || err.message?.includes('price')) {
        errorMessage = err.message;
        errorCode = 'PLAN_ERROR';
        retry = false;
      } else if (err.message?.includes('network') || err.message?.includes('fetch')) {
        errorMessage = 'Network error. Please check your connection and try again.';
        errorCode = 'NETWORK_ERROR';
        retry = true;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError({ message: errorMessage, code: errorCode, retry });
    } finally {
      setLoading(false);
    }
  };

  // ✅ RETRY HANDLER
  const handleRetry = async () => {
    if (error?.code === 'PLANS_LOAD_ERROR') {
      await loadSubscriptionPlans();
    } else {
      setError(null);
    }
  };

  // ✅ LOADING STATE
  if (validatingParams || plansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {validatingParams ? 'Validating Parameters' : 'Loading Plan Details'}
          </h2>
          <p className="text-gray-600">
            {validatingParams 
              ? 'Checking your selected plan and billing cycle...' 
              : 'Fetching the latest pricing information...'
            }
          </p>
          {planParam && (
            <p className="text-sm text-gray-500 mt-2">
              Plan: {planParam} • Cycle: {cycleParam}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ✅ ERROR STATE
  if (error && !selectedPlan) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 rounded-full p-3 mx-auto w-16 h-16 flex items-center justify-center mb-4">
            <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Checkout Error</h2>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <p className="text-sm text-gray-500 mb-4">
            Parameters: plan={planParam}, cycle={cycleParam}
          </p>
          <div className="space-y-3">
            {error.retry && (
              <button
                onClick={handleRetry}
                className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Try Again
              </button>
            )}
            <button
              onClick={() => navigate('/admin/upgrade')}
              className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Back to Plans
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ SUCCESSFUL LOAD - SHOW CHECKOUT
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/upgrade')}
            className="flex items-center text-indigo-600 hover:text-indigo-800 mb-4 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to pricing
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Complete Your Subscription</h1>
          <p className="text-gray-600 mt-2">
            You're upgrading <strong>{organization?.name}</strong> to the {selectedPlan?.displayName} plan
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Subscription Details</h2>
            
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm text-red-700 mb-2">{error.message}</p>
                    {error.retry && (
                      <button
                        onClick={handleRetry}
                        className="text-sm text-red-600 hover:text-red-800 underline"
                      >
                        Try again
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Plan Details */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between">
                <span className="text-gray-600">Organization:</span>
                <span className="font-medium">{organization?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Plan:</span>
                <span className="font-medium">{selectedPlan?.displayName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Plan ID:</span>
                <span className="font-medium text-sm text-gray-500">{selectedPlan?.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Billing:</span>
                <span className="font-medium capitalize">{selectedPlan?.billingCycle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Price:</span>
                <span className="font-medium text-lg text-indigo-600">
                  ${selectedPlan?.price}/{selectedPlan?.billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium">{user?.email}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <form onSubmit={handleCheckout}>
              <button
                type="submit"
                disabled={loading || !!error}
                className="w-full bg-indigo-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating secure checkout...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <CreditCardIcon className="h-5 w-5 mr-2" />
                    Continue to Stripe Checkout
                  </div>
                )}
              </button>
            </form>

            {/* Security Badges */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center text-sm text-gray-500">
                <ShieldCheckIcon className="h-4 w-4 mr-2" />
                Secure payment powered by Stripe
              </div>
              <div className="flex items-center justify-center text-sm text-gray-500">
                <CheckCircleIcon className="h-4 w-4 mr-2" />
                30-day money back guarantee
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Plan:</span>
                <span className="font-medium">{selectedPlan?.displayName}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Features included:</span>
                <span className="text-sm text-gray-500">Everything in plan</span>
              </div>

              {/* Features List */}
              <div className="pt-4 border-t border-gray-200">
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center">
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    {selectedPlan?.limits?.surveys === 999999 ? 'Unlimited surveys' : `${selectedPlan?.limits?.surveys} surveys`}
                  </li>
                  <li className="flex items-center">
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    {selectedPlan?.limits?.responses || 0} responses per month
                  </li>
                  <li className="flex items-center">
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    {selectedPlan?.limits?.users || 1} team member{(selectedPlan?.limits?.users || 1) > 1 ? 's' : ''}
                  </li>
                  <li className="flex items-center">
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    Advanced analytics & reporting
                  </li>
                  <li className="flex items-center">
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                    Priority email support
                  </li>
                </ul>
              </div>

              {/* Total */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>Total:</span>
                  <span className="text-indigo-600">
                    ${selectedPlan?.price}/{selectedPlan?.billingCycle === 'annual' ? 'year' : 'month'}
                  </span>
                </div>
                {selectedPlan?.billingCycle === 'annual' && (
                  <p className="text-sm text-green-600 text-right mt-1">
                    Save up to 20% with annual billing
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
