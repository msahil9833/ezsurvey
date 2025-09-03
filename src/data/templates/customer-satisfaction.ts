// src/data/templates/customer-satisfaction.ts
export const customerSatisfactionTemplate = {
  id: 'customer-satisfaction-v1',
  name: 'Customer Satisfaction Survey',
  category: 'business',
  description: 'Comprehensive customer feedback survey with NPS scoring and detailed insights',
  tags: ['customer', 'satisfaction', 'nps', 'feedback'],
  estimatedTime: '3-5 minutes',
  questions: 8,
  features: ['NPS Score', 'Rating Matrix', 'Conditional Logic', 'File Upload'],
  schema: {
    "title": "Customer Satisfaction Survey",
    "description": "We value your feedback! Help us improve our services.",
    "logoPosition": "right",
    "completedHtml": "<div style='text-align: center; padding: 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 12px;'><h3>🎉 Thank You!</h3><p>Your feedback has been submitted successfully. We appreciate your time!</p></div>",
    "pages": [
      {
        "name": "satisfaction_page",
        "title": "📊 Overall Experience",
        "elements": [
          {
            "type": "rating",
            "name": "overall_satisfaction",
            "title": "How satisfied are you with our service overall?",
            "description": "Please rate your overall experience with us",
            "isRequired": true,
            "rateMin": 1,
            "rateMax": 5,
            "rateStep": 1,
            "rateValues": [
              { "value": 1, "text": "😞 Very Dissatisfied" },
              { "value": 2, "text": "😐 Dissatisfied" },
              { "value": 3, "text": "😊 Neutral" },
              { "value": 4, "text": "😄 Satisfied" },
              { "value": 5, "text": "🤩 Very Satisfied" }
            ]
          },
          {
            "type": "rating",
            "name": "nps_score",
            "title": "How likely are you to recommend us to a friend or colleague?",
            "description": "0 = Not at all likely, 10 = Extremely likely",
            "isRequired": true,
            "rateMin": 0,
            "rateMax": 10,
            "rateStep": 1,
            "displayMode": "buttons"
          }
        ]
      },
      {
        "name": "detailed_feedback",
        "title": "📝 Detailed Feedback",
        "elements": [
          {
            "type": "matrix",
            "name": "service_aspects",
            "title": "Please rate the following aspects of our service:",
            "isRequired": true,
            "columns": [
              { "value": 1, "text": "Poor" },
              { "value": 2, "text": "Fair" },
              { "value": 3, "text": "Good" },
              { "value": 4, "text": "Very Good" },
              { "value": 5, "text": "Excellent" }
            ],
            "rows": [
              { "value": "product_quality", "text": "🎯 Product/Service Quality" },
              { "value": "customer_support", "text": "🎧 Customer Support" },
              { "value": "delivery_speed", "text": "🚀 Delivery/Response Speed" },
              { "value": "value_for_money", "text": "💰 Value for Money" },
              { "value": "ease_of_use", "text": "⚡ Ease of Use" }
            ]
          },
          {
            "type": "comment",
            "name": "improvement_suggestions",
            "title": "What can we do to improve your experience?",
            "description": "Your suggestions help us serve you better",
            "placeholder": "Share your thoughts and suggestions...",
            "maxLength": 500
          }
        ]
      },
      {
        "name": "customer_info",
        "title": "👤 About You (Optional)",
        "elements": [
          {
            "type": "dropdown",
            "name": "customer_type",
            "title": "How would you describe yourself?",
            "choices": [
              { "value": "new_customer", "text": "🆕 New Customer (0-6 months)" },
              { "value": "regular_customer", "text": "🔄 Regular Customer (6 months - 2 years)" },
              { "value": "long_term_customer", "text": "⭐ Long-term Customer (2+ years)" },
              { "value": "returning_customer", "text": "🔙 Returning Customer" }
            ]
          },
          {
            "type": "file",
            "name": "additional_files",
            "title": "Any screenshots or documents to share?",
            "description": "Optional: Upload any relevant files (screenshots, receipts, etc.)",
            "allowMultiple": true,
            "maxSize": 10485760,
            "acceptedTypes": "image/*,.pdf,.doc,.docx"
          }
        ]
      }
    ],
    "showQuestionNumbers": "off",
    "questionTitleLocation": "top",
    "showProgressBar": "top",
    "progressBarType": "pages",
    "goNextPageAutomatic": false,
    "showNavigationButtons": "both",
    "questionsOnPageMode": "questionPerPage",
    "widthMode": "static",
    "width": "100%"
  }
};
