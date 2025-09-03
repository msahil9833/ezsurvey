// src/components/Pricing.tsx - INTERACTIVE MARKETING MASTERPIECE
import {
  ChartBarIcon,
  CheckIcon,
  CogIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { motion, useInView } from 'framer-motion';
import React, { useRef, useState } from 'react';

const Pricing: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(true);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>('essential');
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  // ✅ EXACT CLIENT SPECIFICATIONS FROM IMAGE
  const plans = [
    {
      id: 'basic',
      name: "Basic",
      description: "Perfect for small organizations getting started with professional surveys",
      priceAnnual: 12,
      priceAnnualTotal: 144,
      priceMonthly: 17,
      period: isAnnual ? "/month, billed annually" : "/month",
      savings: isAnnual ? "Save $60/year" : null,
      features: {
        responses: "2,000 responses/month",
        questions: "Up to 30 questions per survey",
        languages: "2 Languages",
        logic: "Basic Logic",
        branding: "Add Logo",
        domain: false,
        embedded: "Website/Email Embed",
        templates: "10 Prebuilt",
        advancedQuestions: "Standard Types",
        fileUpload: false,
        analytics: "Basic Charts",
        export: "CSV/XLS",
        rShiny: false,
        integrations: false,
        users: "1 User",
        collaboration: false,
        emailSending: "1,000/month",
        accessControls: "Password-Protect",
        support: false,
        concierge: false
      },
      buttonText: "Start Basic Plan",
      buttonClass: "border-2 border-green-500 text-green-600 hover:bg-green-50 focus:ring-2 focus:ring-green-400",
      cardClass: "border-green-200 hover:border-green-400",
      accentColor: "green"
    },
    {
      id: 'essential',
      name: "Essential",
      description: "Best for growing organizations with advanced survey needs and team collaboration",
      priceAnnual: 40,
      priceAnnualTotal: 480,
      priceMonthly: 57,
      period: isAnnual ? "/month, billed annually" : "/month",
      savings: isAnnual ? "Save $204/year" : null,
      features: {
        responses: "5,000 responses/month",
        questions: "Up to 100 questions per survey",
        languages: "Up to 10 Languages",
        logic: "Advanced Logic",
        branding: "Add Logo + Remove Footer",
        domain: false,
        embedded: "Website/Email Embed + iFrame",
        templates: "30+ Sector Templates",
        advancedQuestions: "Advanced Widgets",
        fileUpload: true,
        analytics: "Cross-tabs + Comparisons",
        export: "CSV/XLS + SPSS",
        rShiny: false,
        integrations: "Zapier, Sheets",
        users: "3 Users",
        collaboration: "Shared Editing",
        emailSending: "5,000/month",
        accessControls: "Invite-only Access",
        support: false,
        concierge: false
      },
      buttonText: "Start Essential Plan",
      buttonClass: "bg-blue-600 hover:bg-blue-700 text-white focus:ring-2 focus:ring-blue-400 shadow-lg hover:shadow-xl",
      cardClass: "border-blue-300 hover:border-blue-500 ring-2 ring-blue-100",
      accentColor: "blue",
      highlighted: true,
      badge: "MOST POPULAR",
      popular: true
    },
    {
      id: 'pro',
      name: "Pro",
      description: "Full-featured enterprise solution with unlimited capabilities and premium support",
      priceAnnual: 99,
      priceAnnualTotal: 1188,
      priceMonthly: 129,
      period: isAnnual ? "/month, billed annually" : "/month",
      savings: isAnnual ? "Save $360/year" : null,
      features: {
        responses: "10,000 responses/month",
        questions: "Unlimited questions per survey",
        languages: "Up to 20 Languages",
        logic: "Full Conditional + Calculated Logic",
        branding: "Full White-Label + Custom Domain",
        domain: "surveys.yournonprofit.org",
        embedded: "Website/Email Embed + iFrame + JS API",
        templates: "All + Customizable",
        advancedQuestions: "All SurveyJS Pro Widgets",
        fileUpload: true,
        analytics: "Trends, Word Clouds, Time Series",
        export: "CSV/XLS/SPSS + JSON, SQL, API",
        rShiny: "100 active hours/month",
        integrations: "Zapier, Sheets, Airtable, Salesforce, API",
        users: "5 Users",
        collaboration: "Full Roles + Access Control",
        emailSending: "10,000/month",
        accessControls: "Tokenized Pre-fill Links",
        support: "Email support (3 business day response)",
        concierge: "Available upon request – extra cost"
      },
      buttonText: "Start Pro Plan",
      buttonClass: "border-2 border-purple-500 text-purple-600 hover:bg-purple-50 focus:ring-2 focus:ring-purple-400",
      cardClass: "border-purple-200 hover:border-purple-400",
      accentColor: "purple",
      enterprise: true
    }
  ];

  // ✅ INTERACTIVE ANIMATIONS
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut" as any 
      }
    }
  };

  const featureVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.4
      }
    }
  };

  // ✅ INTERACTIVE HANDLERS
  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    // Add analytics tracking here
    console.log(`Plan selected: ${planId}`);
  };

  const getPrice = (plan: any) => {
    return isAnnual ? plan.priceAnnual : plan.priceMonthly;
  };

  const getAccentColors = (color: string) => {
    const colors = {
      green: {
        badge: 'bg-green-500',
        text: 'text-green-600',
        bg: 'bg-green-50',
        border: 'border-green-200',
        ring: 'ring-green-100'
      },
      blue: {
        badge: 'bg-blue-500',
        text: 'text-blue-600',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        ring: 'ring-blue-100'
      },
      purple: {
        badge: 'bg-purple-500',
        text: 'text-purple-600',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        ring: 'ring-purple-100'
      }
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <section 
      id="pricing" 
      ref={sectionRef} 
      className="py-24 bg-gradient-to-b from-white via-blue-50/30 to-white relative overflow-hidden"
    >
      {/* ✅ BACKGROUND EFFECTS */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-30"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-30"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* ✅ ANIMATED HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={isInView ? { scale: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-6"
          >
            <SparklesIcon className="h-4 w-4 mr-2" />
            Survey Platform Built for Nonprofits
          </motion.div>

          <h2 className="text-4xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
            Choose Your Perfect Plan
          </h2>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Professional survey tools designed exclusively for nonprofit organizations. 
            <span className="font-semibold text-blue-600"> All plans include unlimited surveys</span> and enterprise-grade security.
          </p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="inline-flex items-center text-sm text-gray-500"
          >
            <ShieldCheckIcon className="h-4 w-4 mr-2" />
            14-day free trial • No credit card required • Cancel anytime
          </motion.div>
        </motion.div>

        {/* ✅ INTERACTIVE BILLING TOGGLE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex justify-center items-center mb-16"
        >
          <div className="relative flex items-center justify-center bg-white p-1 rounded-xl shadow-lg border border-gray-200">
            <motion.div
              className={`absolute h-10 bg-blue-600 rounded-lg transition-all duration-300 ${
                isAnnual ? 'left-1 w-20' : 'left-24 w-24'
              }`}
              layoutId="toggleBg"
            />
            
            <button
              onClick={() => setIsAnnual(true)}
              className={`relative z-10 py-2 px-6 rounded-lg font-semibold transition-all duration-300 ${
                isAnnual ? 'text-white' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Annual
            </button>
            
            <button
              onClick={() => setIsAnnual(false)}
              className={`relative z-10 py-2 px-6 rounded-lg font-semibold transition-all duration-300 ${
                !isAnnual ? 'text-white' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              Monthly
            </button>
          </div>
          
          {isAnnual && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="ml-4 flex items-center"
            >
              <div className="bg-gradient-to-r from-green-400 to-green-600 text-white text-sm py-2 px-4 rounded-full font-semibold shadow-lg">
                <SparklesIcon className="h-4 w-4 inline mr-1" />
                Save up to 30%
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* ✅ INTERACTIVE PRICING CARDS */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12 max-w-7xl mx-auto"
        >
          {plans.map((plan) => {
            const accent = getAccentColors(plan.accentColor);
            const isHovered = hoveredPlan === plan.id;
            const isSelected = selectedPlan === plan.id;
            
            return (
              <motion.div
                key={plan.id}
                variants={cardVariants}
                whileHover={{ 
                  scale: 1.02,
                  y: -8,
                  transition: { duration: 0.3 }
                }}
                onHoverStart={() => setHoveredPlan(plan.id)}
                onHoverEnd={() => setHoveredPlan(null)}
                onClick={() => handlePlanSelect(plan.id)}
                className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
                  plan.highlighted
                    ? 'bg-white border-2 border-blue-400 shadow-2xl ring-4 ring-blue-100 transform scale-105'
                    : 'bg-white border-2 shadow-xl hover:shadow-2xl'
                } ${plan.cardClass} ${
                  isSelected ? 'ring-4 ring-opacity-50' : ''
                }`}
              >
                {/* ✅ POPULAR BADGE */}
                {plan.highlighted && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20"
                  >
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      <StarIcon className="h-4 w-4 inline mr-1" />
                      {plan.badge}
                    </div>
                  </motion.div>
                )}

                {/* ✅ ENTERPRISE BADGE */}
                {plan.enterprise && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-4 right-4 z-20"
                  >
                    <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">
                      <RocketLaunchIcon className="h-3 w-3 inline mr-1" />
                      ENTERPRISE
                    </div>
                  </motion.div>
                )}
                
                <div className="p-8 pt-12">
                  {/* ✅ PLAN HEADER */}
                  <div className="text-center mb-8">
                    <motion.h3 
                      className={`text-2xl font-bold mb-3 ${accent.text}`}
                      animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
                    >
                      {plan.name}
                    </motion.h3>
                    <p className="text-gray-600 mb-6 min-h-[60px] leading-relaxed">{plan.description}</p>
                    
                    {/* ✅ ANIMATED PRICE */}
                    <div className="mb-6">
                      <motion.div
                        key={`${plan.id}-${isAnnual}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-end justify-center"
                      >
                        <span className="text-5xl font-extrabold text-gray-900">
                          ${getPrice(plan)}
                        </span>
                        <span className="text-gray-500 ml-2 mb-1">{plan.period}</span>
                      </motion.div>
                      
                      {isAnnual && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-2"
                        >
                          <div className="text-sm text-gray-500">
                            ${plan.priceAnnualTotal}/year total
                          </div>
                          {plan.savings && (
                            <div className="text-sm font-semibold text-green-600">
                              {plan.savings}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* ✅ KEY FEATURES HIGHLIGHT */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center">
                        <ChartBarIcon className="h-4 w-4 text-blue-500 mr-2" />
                        <span className="font-medium">{plan.features.responses}</span>
                      </div>
                      <div className="flex items-center">
                        <UsersIcon className="h-4 w-4 text-green-500 mr-2" />
                        <span className="font-medium">{plan.features.users}</span>
                      </div>
                      <div className="flex items-center">
                        <GlobeAltIcon className="h-4 w-4 text-purple-500 mr-2" />
                        <span className="font-medium">{plan.features.languages}</span>
                      </div>
                      <div className="flex items-center">
                        <CogIcon className="h-4 w-4 text-orange-500 mr-2" />
                        <span className="font-medium">{plan.features.logic}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* ✅ DETAILED FEATURES */}
                  <div className="space-y-3 mb-8">
                    <h4 className="font-semibold text-gray-900 mb-4">Everything included:</h4>
                    
                    {/* Core Features */}
                    <motion.div variants={featureVariants} className="flex items-start">
                      <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm"><strong>Questions:</strong> {plan.features.questions}</span>
                    </motion.div>
                    
                    <motion.div variants={featureVariants} className="flex items-start">
                      <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm"><strong>Templates:</strong> {plan.features.templates}</span>
                    </motion.div>
                    
                    <motion.div variants={featureVariants} className="flex items-start">
                      <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm"><strong>Branding:</strong> {plan.features.branding}</span>
                    </motion.div>
                    
                    <motion.div variants={featureVariants} className="flex items-start">
                      <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm"><strong>Analytics:</strong> {plan.features.analytics}</span>
                    </motion.div>
                    
                    <motion.div variants={featureVariants} className="flex items-start">
                      <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm"><strong>Export:</strong> {plan.features.export}</span>
                    </motion.div>

                    {/* Advanced Features */}
                    {plan.features.fileUpload && (
                      <motion.div variants={featureVariants} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>File Upload:</strong> Enabled</span>
                      </motion.div>
                    )}

                    {plan.features.domain && (
                      <motion.div variants={featureVariants} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Custom Domain:</strong> {plan.features.domain}</span>
                      </motion.div>
                    )}

                    {plan.features.rShiny && (
                      <motion.div variants={featureVariants} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>R Shiny Dashboard:</strong> {plan.features.rShiny}</span>
                      </motion.div>
                    )}

                    {plan.features.support && (
                      <motion.div variants={featureVariants} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Support:</strong> {plan.features.support}</span>
                      </motion.div>
                    )}

                    {plan.features.concierge && (
                      <motion.div variants={featureVariants} className="flex items-start">
                        <CheckIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-sm"><strong>Concierge:</strong> {plan.features.concierge}</span>
                      </motion.div>
                    )}
                  </div>
                  
                  {/* ✅ INTERACTIVE CTA BUTTON */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 ${plan.buttonClass}`}
                  >
                    <span className="flex items-center justify-center">
                      {plan.highlighted && <StarIcon className="h-5 w-5 mr-2" />}
                      {plan.buttonText}
                      {plan.enterprise && <RocketLaunchIcon className="h-5 w-5 ml-2" />}
                    </span>
                  </motion.button>

                  {/* ✅ PLAN GUARANTEE */}
                  <motion.p 
                    className="text-center text-xs text-gray-500 mt-4"
                    initial={{ opacity: 0.6 }}
                    whileHover={{ opacity: 1 }}
                  >
                    14-day free trial • Cancel anytime
                  </motion.p>
                </div>

                {/* ✅ HOVER EFFECT OVERLAY */}
                <motion.div
                  className={`absolute inset-0 ${accent.bg} opacity-0 pointer-events-none`}
                  animate={{ opacity: isHovered ? 0.05 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>
            );
          })}
        </motion.div>

        {/* ✅ BOTTOM CTA SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 border border-blue-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Need a Custom Solution?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Large organizations with specific requirements can get custom pricing and dedicated support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <EnvelopeIcon className="h-5 w-5 inline mr-2" />
                Contact Sales
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="border-2 border-gray-300 text-gray-600 px-8 py-3 rounded-lg font-semibold hover:border-blue-400 hover:text-blue-600 transition-all"
              >
                <LightBulbIcon className="h-5 w-5 inline mr-2" />
                Schedule Demo
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;
