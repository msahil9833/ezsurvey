// src/api/stripeService.ts - Stripe Payment API Service
import api from './axios';

// 🔥 STRIPE REQUEST INTERFACES
export interface CreateCheckoutSessionRequest {
  priceId: string;
  planId: string;
  successUrl?: string;
  cancelUrl?: string;
}

export interface HandlePaymentSuccessRequest {
  sessionId: string;
}

export interface CreatePortalSessionRequest {
  returnUrl?: string;
}

export interface UpdateSubscriptionRequest {
  subscriptionId: string;
  priceId: string;
}



export interface PaymentSuccessResponse {
  message: string;
  data: {
    success: boolean;
    organizationId: string;
    subscriptionId: string;
    planId: string;
    status: string;
    session: {
      id: string;
      status: string;
      payment_status: string;
      amount_total: number;
    };
  };
}

export interface SubscriptionStatusResponse {
  message: string;
  data: {
    organization: {
      subscriptionStatus: string;
      currentPlanLevel: string;
      stripeCustomerId: string | null;
      stripeSubscriptionId: string | null;
      nextBillingDate: string | null;
      lastPaymentDate: string | null;
      lastPaymentAmount: number | null;
      lastPaymentStatus: string | null;
    };
    stripeSubscription?: {
      id: string;
      status: string;
      current_period_start: number;
      current_period_end: number;
      cancel_at_period_end: boolean;
    };
    upcomingInvoice?: {
      amount_due: number;
      due_date: number;
    };
  };
}

export interface BillingPortalResponse {
  message: string;
  data: {
    url: string;
    sessionId: string;
  };
}

export interface PaymentMethodsResponse {
  message: string;
  data: {
    paymentMethods: Array<{
      id: string;
      type: string;
      card?: {
        brand: string;
        last4: string;
        exp_month: number;
        exp_year: number;
      };
    }>;
  };
}

export interface InvoiceHistoryResponse {
  message: string;
  data: {
    invoices: Array<{
      id: string;
      amount_paid: number;
      currency: string;
      status: string;
      created: number;
      invoice_pdf: string;
    }>;
  };
}

export interface CheckoutSessionResponse {
  message: string;
  data?: {  // 🔥 MAKE OPTIONAL
    sessionId: string;
    url: string;
    customerId: string;
  };
  // 🔥 ALSO HANDLE DIRECT RESPONSE
  sessionId?: string;
  url?: string;
}
class StripeService {
  /**
   * Create Stripe checkout session
   */
 async createCheckoutSession(checkoutData: CreateCheckoutSessionRequest): Promise<CheckoutSessionResponse> {
  try {
    console.log('🚀 Creating Stripe checkout session:', checkoutData);
    
    const response = await api.post<CheckoutSessionResponse>('/stripe/create-checkout-session', {
      priceId: checkoutData.priceId,
      planId: checkoutData.planId,
      successUrl: checkoutData.successUrl,
      cancelUrl: checkoutData.cancelUrl
    });
    
    console.log('✅ Checkout session response:', response.data);
    return response.data; // This will be the actual response from backend
  } catch (error: any) {
    console.error('❌ Create checkout session error:', error);
    throw this.handleError(error);
  }
}

  /**
   * Handle successful payment callback
   */
  async handlePaymentSuccess(paymentData: HandlePaymentSuccessRequest): Promise<PaymentSuccessResponse> {
    try {
      console.log('🎉 Handling payment success:', paymentData);
      
      const response = await api.post<PaymentSuccessResponse>('/stripe/handle-success', {
        session_id: paymentData.sessionId
      });
      
      console.log('✅ Payment success handled:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Handle payment success error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get current subscription status
   */
  async getSubscriptionStatus(): Promise<SubscriptionStatusResponse> {
    try {
      console.log('🔍 Getting subscription status...');
      
      const response = await api.get<SubscriptionStatusResponse>('/stripe/subscription-status');
      
      console.log('✅ Subscription status retrieved:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Get subscription status error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Create billing portal session
   */
  async createBillingPortalSession(portalData?: CreatePortalSessionRequest): Promise<BillingPortalResponse> {
    try {
      console.log('🔄 Creating billing portal session...');
      
      const response = await api.post<BillingPortalResponse>('/stripe/create-portal-session', {
        returnUrl: portalData?.returnUrl || `${window.location.origin}/admin/settings?tab=billing`
      });
      
      console.log('✅ Billing portal session created:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Create billing portal error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Update subscription to new plan
   */
  async updateSubscription(updateData: UpdateSubscriptionRequest): Promise<PaymentSuccessResponse> {
    try {
      console.log('🔄 Updating subscription:', updateData);
      
      const response = await api.post<PaymentSuccessResponse>('/stripe/update-subscription', {
        subscriptionId: updateData.subscriptionId,
        priceId: updateData.priceId
      });
      
      console.log('✅ Subscription updated:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Update subscription error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(immediate: boolean = false): Promise<{ success: boolean; message: string }> {
    try {
      console.log('❌ Cancelling subscription, immediate:', immediate);
      
      const response = await api.post('/stripe/cancel-subscription', {
        immediate
      });
      
      console.log('✅ Subscription cancelled:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Cancel subscription error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Reactivate cancelled subscription
   */
  async reactivateSubscription(): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🔄 Reactivating subscription...');
      
      const response = await api.post('/stripe/reactivate-subscription');
      
      console.log('✅ Subscription reactivated:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Reactivate subscription error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get payment methods
   */
  async getPaymentMethods(): Promise<PaymentMethodsResponse> {
    try {
      console.log('💳 Getting payment methods...');
      
      const response = await api.get<PaymentMethodsResponse>('/stripe/payment-methods');
      
      console.log('✅ Payment methods retrieved:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Get payment methods error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get invoice history
   */
  async getInvoiceHistory(): Promise<InvoiceHistoryResponse> {
    try {
      console.log('📄 Getting invoice history...');
      
      const response = await api.get<InvoiceHistoryResponse>('/stripe/invoices');
      
      console.log('✅ Invoice history retrieved:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Get invoice history error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get upcoming invoice preview
   */
  async getUpcomingInvoice(priceId?: string): Promise<{ amount: number; currency: string; date: string }> {
    try {
      console.log('🔮 Getting upcoming invoice preview...');
      
      const response = await api.get('/stripe/upcoming-invoice', {
        params: { priceId }
      });
      
      console.log('✅ Upcoming invoice retrieved:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Get upcoming invoice error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Apply promo code to subscription
   */
  async applyPromoCode(promoCode: string): Promise<{ success: boolean; discount: any; message: string }> {
    try {
      console.log('🎟️ Applying promo code:', promoCode);
      
      const response = await api.post('/stripe/apply-promo', {
        promoCode
      });
      
      console.log('✅ Promo code applied:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Apply promo code error:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get available plans and pricing
   */
  async getAvailablePlans(): Promise<{ plans: Array<any> }> {
    try {
      console.log('📋 Getting available plans...');
      
      const response = await api.get('/stripe/plans');
      
      console.log('✅ Available plans retrieved:', response.data);
      return response.data.data;
    } catch (error: any) {
      console.error('❌ Get available plans error:', error);
      throw this.handleError(error);
    }
  }

  // Enhanced error handling method (same pattern as trialService)
  private handleError(error: any): Error {
    if (error.response?.data) {
      const { data } = error.response;
      
      // Handle Stripe-specific error codes
      if (data.errorCode) {
        switch (data.errorCode) {
          case 'STRIPE_ERROR':
            return new Error('Payment processing failed. Please try again.');
          case 'CARD_DECLINED':
            return new Error('Your card was declined. Please try a different payment method.');
          case 'SUBSCRIPTION_NOT_FOUND':
            return new Error('Subscription not found. Please contact support.');
          case 'CUSTOMER_NOT_FOUND':
            return new Error('Customer account not found. Please contact support.');
          case 'INVALID_PRICE_ID':
            return new Error('Invalid pricing plan selected. Please try again.');
          case 'PAYMENT_METHOD_REQUIRED':
            return new Error('Payment method is required to complete this action.');
          case 'SUBSCRIPTION_ALREADY_CANCELLED':
            return new Error('Subscription is already cancelled.');
          case 'PROMO_CODE_INVALID':
            return new Error('Promo code is invalid or expired.');
          case 'INSUFFICIENT_FUNDS':
            return new Error('Insufficient funds. Please try a different payment method.');
          case 'WEBHOOK_ERROR':
            return new Error('Payment webhook processing failed. Please contact support.');
          default:
            return new Error(data.message || 'Payment operation failed.');
        }
      }
      
      if (data.errors && Array.isArray(data.errors)) {
        return new Error(data.errors.join(', '));
      }
      
      if (data.message) {
        return new Error(data.message);
      }
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return new Error('Network error. Please check your connection.');
    }
    
    if (error.code === 'ECONNABORTED') {
      return new Error('Request timeout. Please try again.');
    }
    
    return new Error('Something went wrong with the payment. Please try again.');
  }
}

export default new StripeService();
