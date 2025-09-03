// pages/admin/Upgrade.tsx - ALIGNED WITH OUR ARCHITECTURE
import {
  ArrowRightIcon,
  ChartBarIcon,
  CheckIcon,
  ClockIcon,
  CogIcon,
  CreditCardIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  StarIcon,
  TrophyIcon,
  UsersIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import subscriptionService, { SubscriptionPlan } from '../../api/subscriptionService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Upgrade: React.FC = () => {
  // ✅ ENHANCED: Use AuthContext helpers instead of direct API calls
  const { user, organization, isProfessional, isTrialUser, refreshAuth } = useAuth();
  const navigate = useNavigate();
  
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [loading, setLoading] = useState(false);
  
  // ✅ SIMPLIFIED: Remove redundant trial state (use AuthContext)
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState<string | null>(null);

  // ✅ REDIRECT: If already professional, redirect to dashboard
  useEffect(() => {
    if (isProfessional) {
      toast.success('You already have a Professional plan!');
      navigate('/admin/dashboard');
      return;
    }
  }, [isProfessional, navigate]);

  useEffect(() => {
    loadSubscriptionPlans();
  }, []);

  // ✅ ENHANCED: Listen for subscription updates
  useEffect(() => {
    const handleSubscriptionUpdate = () => {
      console.log('📡 Upgrade: Subscription updated, redirecting to dashboard');
      toast.success('🎉 Professional plan activated! Redirecting...');
      setTimeout(() => navigate('/admin/dashboard'), 2000);
    };

    window.addEventListener('subscription-updated', handleSubscriptionUpdate);
    window.addEventListener('auth-refreshed', handleSubscriptionUpdate);
    
    return () => {
      window.removeEventListener('subscription-updated', handleSubscriptionUpdate);
      window.removeEventListener('auth-refreshed', handleSubscriptionUpdate);
    };
  }, [navigate]);

  const loadSubscriptionPlans = async () => {
    try {
      setPlansLoading(true);
      setPlansError(null);
      
      const fetchedPlans = await subscriptionService.getPlans();
      setPlans(fetchedPlans);
      
      console.log('✅ Loaded subscription plans:', fetchedPlans.length);
    } catch (error: any) {
      console.error('❌ Failed to load plans:', error);
      setPlansError(error.message);
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  };

  // ✅ ENHANCED: Better upgrade handling with success feedback
  const handleUpgrade = async (planId: string) => {
    setLoading(true);
    try {
      console.log('🚀 Upgrading to plan:', planId, 'Billing cycle:', billingCycle);
      
      const selectedPlan = filteredPlans.find(p => p.id === planId);
      console.log('📋 Selected plan details:', selectedPlan);
      
      // Show loading feedback
      toast.loading('Preparing checkout...', { duration: 1500 });
      
      // Navigate to checkout with plan details
      setTimeout(() => {
        navigate(`/admin/checkout?plan=${selectedPlan?.name}&cycle=${billingCycle}&planId=${planId}`);
        setLoading(false);
      }, 1500);
      
    } catch (error) {
      console.error('Upgrade error:', error);
      toast.error('Failed to start upgrade process. Please try again.');
      setLoading(false);
    }
  };

  const filteredPlans = plans.filter(plan => plan.billingCycle === billingCycle);

  // ✅ SAME: Transform plan for UI (keeping existing logic)
  const transformPlanForUI = (plan: SubscriptionPlan) => {
    return {
      id: plan.id,
      name: plan.name,
      displayName: plan.displayName,
      price: plan.price,
      description: plan.description || 'Professional subscription plan',
      isPopular: plan.isPopular,
      ctaText: plan.ctaText || 'Upgrade Now',
      
      features: {
        surveys: `${plan.limits?.surveys === 999999 ? 'Unlimited' : plan.limits?.surveys || 0} surveys`,
        responses: `${plan.limits?.responses || 0} responses/month`,
        users: `${plan.limits?.users || 1} team member${plan.limits?.users > 1 ? 's' : ''}`,
        analytics: plan.features?.includes('advanced_analytics') ? 'Advanced analytics' : 'Basic analytics',
        export: plan.features?.includes('pdf_export') ? 'All export formats' : 'CSV export',
        api: plan.features?.includes('api_access') || false,
        customDomain: plan.features?.includes('custom_domain') || false,
        whiteLabel: plan.features?.includes('white_label') || false,
        questions: 'Unlimited questions per survey',
        dashboard: 'Professional dashboard',
        realTime: true,
        questionTypes: '20+ question types',
        logic: 'Advanced logic & branching',
        branding: 'Custom branding',
        teamFeatures: 'Team collaboration',
        sharing: 'Advanced sharing options',
        integrations: 'Multiple integrations',
        webhooks: plan.features?.includes('webhooks') || false,
        support: 'Priority support',
        training: true,
        multiLanguage: 'Multiple languages',
        security: 'Enterprise security'
      }
    };
  };

  const getDiscountPercent = (monthly: number, annual: number) => {
    if (!annual || !monthly) return 0;
    const monthlyCost = monthly * 12;
    const savings = monthlyCost - annual;
    return Math.round((savings / monthlyCost) * 100);
  };

  // ✅ SAME: Loading state
  if (plansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Subscription Plans</h2>
          <p className="text-gray-600">Please wait while we fetch the latest pricing...</p>
        </div>
      </div>
    );
  }

  // ✅ SAME: Error state
  if (plansError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-100 rounded-full p-3 mx-auto w-16 h-16 flex items-center justify-center mb-4">
            <XMarkIcon className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Failed to Load Plans</h2>
          <p className="text-gray-600 mb-4">{plansError}</p>
          <button
            onClick={loadSubscriptionPlans}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ✅ SAME: No plans state
  if (filteredPlans.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Plans Available</h2>
          <p className="text-gray-600">No {billingCycle} plans are currently available.</p>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try {billingCycle === 'monthly' ? 'Annual' : 'Monthly'} Plans
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Enhanced Header Section */}
        <div className="text-center mb-16">
          {/* ✅ ENHANCED: Use AuthContext instead of direct trial API call */}
          {isTrialUser && organization?.trialDaysRemaining !== undefined && (
            <div className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-medium mb-6 ${
              organization.trialDaysRemaining <= 3 ? 'bg-red-100 text-red-800' :
              organization.trialDaysRemaining <= 7 ? 'bg-yellow-100 text-yellow-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              <ClockIcon className="h-4 w-4 mr-2" />
              ⏰ {organization.trialDaysRemaining} days left in your trial - Upgrade now to keep your data!
            </div>
          )}
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Unlock the Full Power of <br />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {organization?.name}'s Surveys
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Join thousands of organizations creating professional surveys, collecting valuable insights, and making data-driven decisions.
          </p>

          {/* ✅ ENHANCED: Current usage from AuthContext */}
          {organization && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8 max-w-2xl mx-auto">
              <h3 className="font-semibold text-gray-900 mb-4">Your Current Usage</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-blue-600">{organization.currentSurveyCount || 0}</p>
                  <p className="text-sm text-gray-600">Surveys Created</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">{organization.currentResponseCount || 0}</p>
                  <p className="text-sm text-gray-600">Responses Collected</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600">{organization.currentUserCount || 1}</p>
                  <p className="text-sm text-gray-600">Team Members</p>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Billing Toggle */}
          <div className="inline-flex items-center bg-white rounded-xl p-1 shadow-md border border-gray-200">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                billingCycle === 'annual'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Annual
              <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Save up to 20%
              </span>
            </button>
          </div>
        </div>

        {/* ✅ SAME: Dynamic pricing cards (keeping all existing UI logic) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {filteredPlans.map((apiPlan) => {
            const plan = transformPlanForUI(apiPlan);
            const monthlyPrice = plan.price;
            
            const correspondingCycle = billingCycle === 'monthly' ? 'annual' : 'monthly';
            const correspondingPlan = plans.find(p => 
              p.name === apiPlan.name && p.billingCycle === correspondingCycle
            );
            
            const discount = correspondingPlan && billingCycle === 'annual' 
              ? getDiscountPercent(monthlyPrice, correspondingPlan.price)
              : 0;

            return (
              <div
                key={plan.id}
                className={`relative bg-white rounded-2xl shadow-lg border-2 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${
                  plan.isPopular 
                    ? 'border-blue-500 ring-4 ring-blue-100 scale-105' 
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 px-6 py-2 bg-blue-500 text-white text-sm font-medium rounded-full shadow-lg">
                    <TrophyIcon className="h-4 w-4 mr-1 inline" />
                    Most Popular
                  </div>
                )}

                <div className="p-8">
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">{plan.displayName}</h3>
                    <p className="text-gray-600 mb-6">{plan.description}</p>
                    
                    <div className="mb-6">
                      <div className="flex items-baseline justify-center mb-2">
                        <span className="text-5xl font-bold text-gray-900">
                          ${billingCycle === 'annual' ? Math.round(monthlyPrice / 12) : monthlyPrice}
                        </span>
                        <span className="text-gray-600 ml-2">/month</span>
                      </div>
                      
                      {billingCycle === 'annual' && (
                        <div className="space-y-1">
                          <div className="text-sm text-gray-500">
                            ${monthlyPrice}/year
                          </div>
                          {discount > 0 && (
                            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              💰 Save {discount}% annually
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleUpgrade(plan.id)}
                      disabled={loading}
                      className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 disabled:opacity-50 transform hover:scale-105 ${
                        plan.isPopular
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                          : 'bg-gray-900 text-white hover:bg-gray-800 shadow-md hover:shadow-lg'
                      }`}
                    >
                      {loading ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Processing...
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          {plan.ctaText}
                          <ArrowRightIcon className="h-5 w-5 ml-2" />
                        </div>
                      )}
                    </button>
                  </div>

                  {/* Enhanced Features - KEEPING ALL EXISTING FEATURE DISPLAY LOGIC */}
                  <div className="space-y-6">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                      <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                      Everything included:
                    </h4>
                    
                    <div className="space-y-4">
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center">
                          <DocumentTextIcon className="h-4 w-4 text-blue-500 mr-3 flex-shrink-0" />
                          <span><strong>Surveys:</strong> {plan.features.surveys}</span>
                        </div>
                        <div className="flex items-center">
                          <ChartBarIcon className="h-4 w-4 text-blue-500 mr-3 flex-shrink-0" />
                          <span><strong>Responses:</strong> {plan.features.responses}</span>
                        </div>
                        <div className="flex items-center">
                          <UsersIcon className="h-4 w-4 text-blue-500 mr-3 flex-shrink-0" />
                          <span><strong>Team:</strong> {plan.features.users}</span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center">
                            <CheckIcon className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                            <span>{plan.features.analytics}</span>
                          </div>
                          <div className="flex items-center">
                            <CheckIcon className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                            <span>{plan.features.export}</span>
                          </div>
                          
                          {plan.features.api && (
                            <div className="flex items-center">
                              <StarIcon className="h-4 w-4 text-yellow-500 mr-3 flex-shrink-0" />
                              <span><strong>API Access</strong> for custom integrations</span>
                            </div>
                          )}
                          
                          {plan.features.customDomain && (
                            <div className="flex items-center">
                              <GlobeAltIcon className="h-4 w-4 text-purple-500 mr-3 flex-shrink-0" />
                              <span><strong>Custom Domain</strong> (surveys.yourorg.com)</span>
                            </div>
                          )}
                          
                          {plan.features.whiteLabel && (
                            <div className="flex items-center">
                              <ShieldCheckIcon className="h-4 w-4 text-purple-500 mr-3 flex-shrink-0" />
                              <span><strong>Full White-label</strong> branding</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust & Security */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-8 text-gray-500 mb-6">
            <div className="flex items-center">
              <CreditCardIcon className="h-5 w-5 mr-2" />
              <span className="text-sm">Secure payments by Stripe</span>
            </div>
            <div className="flex items-center">
              <ShieldCheckIcon className="h-5 w-5 mr-2" />
              <span className="text-sm">Enterprise-grade security</span>
            </div>
            <div className="flex items-center">
              <CheckIcon className="h-5 w-5 mr-2" />
              <span className="text-sm">30-day money back guarantee</span>
            </div>
          </div>
          <p className="text-gray-600">
            Questions? <button className="text-blue-600 hover:text-blue-800 font-medium">Contact our support team</button> • Start your free trial today!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Upgrade;
