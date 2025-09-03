// src/data/templates/event-feedback.ts
export const eventFeedbackTemplate = {
  id: 'event-feedback-v1',
  name: 'Event Feedback Survey',
  category: 'events',
  description: 'Gather feedback from event attendees to improve future events',
  tags: ['event', 'feedback', 'conference', 'workshop'],
  estimatedTime: '3-5 minutes',
  questions: 8,
  features: ['Event Rating', 'Multiple Selection', 'Satisfaction Matrix', 'Recommendations'],
  schema: {
    "title": "Event Feedback Survey",
    "description": "Help us make our next event even better!",
    "completedHtml": "<div style='text-align: center; padding: 40px; background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%); color: white; border-radius: 12px;'><h3>🎉 Thank You!</h3><p>Your feedback will help us create amazing future events!</p></div>",
    "pages": [
      {
        "name": "event_experience",
        "elements": [
          {
            "type": "rating",
            "name": "overall_event_rating",
            "title": "How would you rate the overall event?",
            "isRequired": true,
            "rateMin": 1,
            "rateMax": 5,
            "rateValues": ["⭐", "⭐⭐", "⭐⭐⭐", "⭐⭐⭐⭐", "⭐⭐⭐⭐⭐"]
          },
          {
            "type": "matrix",
            "name": "event_aspects",
            "title": "Please rate different aspects of the event:",
            "isRequired": true,
            "columns": [
              {"value": 1, "text": "Poor"},
              {"value": 2, "text": "Fair"},
              {"value": 3, "text": "Good"},
              {"value": 4, "text": "Very Good"},
              {"value": 5, "text": "Excellent"}
            ],
            "rows": [
              {"value": "content", "text": "📚 Content Quality"},
              {"value": "speakers", "text": "🎤 Speakers"},
              {"value": "venue", "text": "🏢 Venue"},
              {"value": "organization", "text": "📋 Organization"},
              {"value": "networking", "text": "🤝 Networking Opportunities"}
            ]
          },
          {
            "type": "checkbox",
            "name": "most_valuable",
            "title": "What was most valuable to you?",
            "choices": [
              {"value": "presentations", "text": "📊 Presentations"},
              {"value": "networking", "text": "🤝 Networking"},
              {"value": "workshops", "text": "🛠️ Workshops"},
              {"value": "qa_sessions", "text": "❓ Q&A Sessions"},
              {"value": "materials", "text": "📄 Event Materials"},
              {"value": "food", "text": "🍽️ Food & Refreshments"}
            ]
          },
          {
            "type": "comment",
            "name": "best_part",
            "title": "What was the best part of the event?",
            "placeholder": "Tell us what you enjoyed most...",
            "maxLength": 250
          },
          {
            "type": "comment",
            "name": "improvements",
            "title": "How could we improve future events?",
            "placeholder": "Share your suggestions...",
            "maxLength": 250
          },
          {
            "type": "radiogroup",
            "name": "attend_future",
            "title": "Would you attend our future events?",
            "isRequired": true,
            "choices": [
              {"value": "definitely", "text": "✅ Definitely"},
              {"value": "probably", "text": "👍 Probably"},
              {"value": "maybe", "text": "🤔 Maybe"},
              {"value": "unlikely", "text": "👎 Unlikely"}
            ]
          },
          {
            "type": "boolean",
            "name": "recommend_event",
            "title": "Would you recommend this event to colleagues?",
            "isRequired": true
          },
          {
            "type": "dropdown",
            "name": "event_frequency",
            "title": "How often would you like us to host such events?",
            "choices": [
              {"value": "monthly", "text": "📅 Monthly"},
              {"value": "quarterly", "text": "📆 Quarterly"},
              {"value": "bi_annually", "text": "📊 Twice a Year"},
              {"value": "annually", "text": "🗓️ Annually"},
              {"value": "as_needed", "text": "🔄 As Needed"}
            ]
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
