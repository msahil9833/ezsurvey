// src/data/templates/basic-customer-feedback.ts
export const basicCustomerFeedbackTemplate = {
  id: 'basic-customer-feedback-v1',
  name: 'Basic Customer Feedback',
  category: 'business',
  description: 'Simple and effective customer feedback collection without file uploads',
  tags: ['customer', 'feedback', 'satisfaction', 'basic'],
  estimatedTime: '2-3 minutes',
  questions: 6,
  features: ['Rating Scale', 'NPS Score', 'Text Input', 'Single Page'],
  schema: {
    "title": "Customer Feedback Survey",
    "description": "Help us improve our services with your valuable feedback",
    "logoPosition": "right",
    "completedHtml": "<div style='text-align: center; padding: 40px; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); color: white; border-radius: 12px;'><h3>🎉 Thank You!</h3><p>Your feedback helps us serve you better!</p></div>",
    "pages": [
      {
        "name": "feedback_page",
        "elements": [
          {
            "type": "rating",
            "name": "overall_satisfaction",
            "title": "How satisfied are you with our service?",
            "isRequired": true,
            "rateMin": 1,
            "rateMax": 5,
            "rateStep": 1,
            "rateValues": [
              {"value": 1, "text": "😞 Very Dissatisfied"},
              {"value": 2, "text": "😐 Dissatisfied"},
              {"value": 3, "text": "😊 Neutral"},
              {"value": 4, "text": "😄 Satisfied"},
              {"value": 5, "text": "🤩 Very Satisfied"}
            ]
          },
          {
            "type": "rating",
            "name": "nps_score",
            "title": "How likely are you to recommend us to others?",
            "description": "0 = Not at all likely, 10 = Extremely likely",
            "isRequired": true,
            "rateMin": 0,
            "rateMax": 10,
            "displayMode": "buttons"
          },
          {
            "type": "comment",
            "name": "feedback_comments",
            "title": "What can we do to improve?",
            "placeholder": "Share your thoughts and suggestions...",
            "maxLength": 300
          },
          {
            "type": "radiogroup",
            "name": "customer_type",
            "title": "How would you describe yourself?",
            "choices": [
              {"value": "new", "text": "🆕 New Customer"},
              {"value": "regular", "text": "🔄 Regular Customer"},
              {"value": "long_term", "text": "⭐ Long-term Customer"}
            ]
          },
          {
            "type": "boolean",
            "name": "recommend_to_friend",
            "title": "Would you recommend us to a friend?",
            "isRequired": true
          },
          {
            "type": "text",
            "name": "contact_email",
            "title": "Email (Optional - for follow-up)",
            "inputType": "email",
            "placeholder": "your.email@example.com"
          }
        ]
      }
    ],
    "showQuestionNumbers": "off",
    "showProgressBar": "bottom",
    "progressBarType": "questions",
    "questionsOnPageMode": "singlePage",
    "showNavigationButtons": true,
    "completeText": "Submit Feedback"
  }
};
