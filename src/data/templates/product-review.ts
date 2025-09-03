// src/data/templates/product-review.ts
export const productReviewTemplate = {
  id: 'product-review-v1',
  name: 'Product Review Survey',
  category: 'business',
  description: 'Collect detailed product reviews and ratings from customers',
  tags: ['product', 'review', 'rating', 'quality'],
  estimatedTime: '2-4 minutes',
  questions: 7,
  features: ['Star Rating', 'Multiple Choice', 'Text Areas', 'Ranking'],
  schema: {
    "title": "Product Review Survey",
    "description": "Share your experience with our product",
    "completedHtml": "<div style='text-align: center; padding: 40px; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; border-radius: 12px;'><h3>⭐ Thank You!</h3><p>Your review helps other customers make informed decisions!</p></div>",
    "pages": [
      {
        "name": "product_review",
        "elements": [
          {
            "type": "rating",
            "name": "product_rating",
            "title": "Overall Product Rating",
            "isRequired": true,
            "rateMin": 1,
            "rateMax": 5,
            "rateValues": ["⭐", "⭐⭐", "⭐⭐⭐", "⭐⭐⭐⭐", "⭐⭐⭐⭐⭐"]
          },
          {
            "type": "checkbox",
            "name": "liked_features",
            "title": "What did you like about the product?",
            "choices": [
              {"value": "quality", "text": "🎯 High Quality"},
              {"value": "design", "text": "🎨 Great Design"},
              {"value": "easy_to_use", "text": "⚡ Easy to Use"},
              {"value": "value", "text": "💰 Good Value"},
              {"value": "fast_delivery", "text": "🚀 Fast Delivery"},
              {"value": "packaging", "text": "📦 Great Packaging"}
            ]
          },
          {
            "type": "comment",
            "name": "positive_feedback",
            "title": "What did you love most about the product?",
            "placeholder": "Tell us what made you happy...",
            "maxLength": 200
          },
          {
            "type": "comment",
            "name": "improvement_areas",
            "title": "How could we improve the product?",
            "placeholder": "Share your suggestions for improvement...",
            "maxLength": 200
          },
          {
            "type": "radiogroup",
            "name": "purchase_again",
            "title": "Would you purchase this product again?",
            "isRequired": true,
            "choices": [
              {"value": "definitely", "text": "✅ Definitely Yes"},
              {"value": "probably", "text": "👍 Probably Yes"},
              {"value": "maybe", "text": "🤔 Maybe"},
              {"value": "probably_not", "text": "👎 Probably Not"},
              {"value": "definitely_not", "text": "❌ Definitely Not"}
            ]
          },
          {
            "type": "dropdown",
            "name": "where_heard",
            "title": "Where did you hear about our product?",
            "choices": [
              {"value": "social_media", "text": "📱 Social Media"},
              {"value": "google", "text": "🔍 Google Search"},
              {"value": "friend", "text": "👥 Friend/Family"},
              {"value": "advertisement", "text": "📺 Advertisement"},
              {"value": "website", "text": "🌐 Website"},
              {"value": "other", "text": "🔄 Other"}
            ]
          },
          {
            "type": "text",
            "name": "reviewer_name",
            "title": "Your Name (Optional)",
            "placeholder": "Enter your name for the review"
          }
        ]
      }
    ],
    "showQuestionNumbers": "off",
    "showProgressBar": "bottom",
    "progressBarType": "questions",
    "questionsOnPageMode": "singlePage",
    "showNavigationButtons": true,
    "completeText": "Submit Review"
  }
};
