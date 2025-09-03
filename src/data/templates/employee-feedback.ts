// src/data/templates/employee-feedback.ts
export const employeeFeedbackTemplate = {
  id: 'employee-feedback-v1',
  name: 'Employee Engagement Survey',
  category: 'employee', 
  description: 'Anonymous employee satisfaction and engagement assessment',
  tags: ['employee', 'engagement', 'hr', 'satisfaction', 'workplace'],
  estimatedTime: '5-8 minutes',
  questions: 12,
  features: ['Anonymous Responses', 'Matrix Questions', 'Branching Logic', 'Departmental Analysis'],
  schema: {
    "title": "Employee Engagement Survey 2024",
    "description": "Your honest feedback helps us create a better workplace for everyone. All responses are completely anonymous.",
    "completedHtml": "<div style='text-align: center; padding: 40px; background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; border-radius: 12px;'><h3>🎉 Thank You for Your Feedback!</h3><p>Your anonymous response has been recorded. Together we'll build a better workplace!</p></div>",
    "pages": [
      {
        "name": "engagement_overview",
        "title": "💼 Work Environment",
        "elements": [
          {
            "type": "matrix",
            "name": "engagement_factors",
            "title": "Please rate your agreement with the following statements:",
            "isRequired": true,
            "columns": [
              { "value": 1, "text": "Strongly Disagree" },
              { "value": 2, "text": "Disagree" },
              { "value": 3, "text": "Neutral" },
              { "value": 4, "text": "Agree" },
              { "value": 5, "text": "Strongly Agree" }
            ],
            "rows": [
              { "value": "job_satisfaction", "text": "😊 I am satisfied with my current role" },
              { "value": "manager_support", "text": "👥 I feel supported by my direct manager" },
              { "value": "growth_opportunities", "text": "📈 I have opportunities for professional growth" },
              { "value": "work_life_balance", "text": "⚖️ I have a good work-life balance" },
              { "value": "company_values", "text": "🎯 I align with the company's values and mission" },
              { "value": "recognition", "text": "🏆 My contributions are recognized and valued" }
            ]
          }
        ]
      },
      {
        "name": "workplace_culture",
        "title": "🤝 Team & Culture",
        "elements": [
          {
            "type": "rating",
            "name": "team_collaboration",
            "title": "How would you rate collaboration within your team?",
            "isRequired": true,
            "rateMin": 1,
            "rateMax": 10,
            "rateStep": 1,
            "minRateDescription": "Poor collaboration",
            "maxRateDescription": "Excellent collaboration"
          },
          {
            "type": "checkbox",
            "name": "communication_preferences",
            "title": "Which communication methods work best for you? (Select all that apply)",
            "choices": [
              { "value": "in_person", "text": "🤝 In-person meetings" },
              { "value": "video_calls", "text": "📹 Video calls (Zoom, Teams)" },
              { "value": "email", "text": "📧 Email communication" },
              { "value": "instant_messaging", "text": "💬 Instant messaging (Slack, Teams Chat)" },
              { "value": "project_tools", "text": "📋 Project management tools" },
              { "value": "phone_calls", "text": "📞 Phone calls" }
            ]
          },
          {
            "type": "boolean",
            "name": "recommend_company",
            "title": "Would you recommend our company as a great place to work?",
            "isRequired": true
          }
        ]
      },
      {
        "name": "feedback_suggestions",
        "title": "💡 Your Voice Matters",
        "elements": [
          {
            "type": "comment",
            "name": "what_you_love",
            "title": "What do you love most about working here?",
            "placeholder": "Tell us what makes our workplace special...",
            "maxLength": 300
          },
          {
            "type": "comment",
            "name": "improvement_areas",
            "title": "What areas could we improve?",
            "placeholder": "Your suggestions for making our workplace even better...",
            "maxLength": 300
          },
          {
            "type": "dropdown",
            "name": "department",
            "title": "Which department do you work in?",
            "isRequired": true,
            "choices": [
              { "value": "engineering", "text": "🔧 Engineering & Development" },
              { "value": "marketing", "text": "📈 Marketing & Growth" },
              { "value": "sales", "text": "💼 Sales & Business Development" },
              { "value": "hr", "text": "👥 Human Resources" },
              { "value": "finance", "text": "💰 Finance & Accounting" },
              { "value": "operations", "text": "⚙️ Operations" },
              { "value": "customer_success", "text": "🎯 Customer Success" },
              { "value": "design", "text": "🎨 Design & Creative" },
              { "value": "other", "text": "🔄 Other" }
            ]
          },
          {
            "type": "dropdown",
            "name": "tenure",
            "title": "How long have you been with the company?",
            "choices": [
              { "value": "less_than_6_months", "text": "Less than 6 months" },
              { "value": "6_months_to_1_year", "text": "6 months - 1 year" },
              { "value": "1_to_2_years", "text": "1 - 2 years" },
              { "value": "2_to_5_years", "text": "2 - 5 years" },
              { "value": "more_than_5_years", "text": "More than 5 years" }
            ]
          }
        ]
      }
    ],
    "showQuestionNumbers": "off",
    "questionTitleLocation": "top", 
    "showProgressBar": "top",
    "progressBarType": "pages",
    "showNavigationButtons": "both",
    "widthMode": "static",
    "width": "100%"
  }
};
