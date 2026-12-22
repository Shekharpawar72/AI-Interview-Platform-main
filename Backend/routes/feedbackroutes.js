// import express from 'express';
// import { generateAndSaveFeedback , getFeedback } from '../controllers/feedbackController.js';
// import userAuth from '../middlewares/userAuth.js';

// const router = express.Router();

// // Route to generate and save feedback for a specific interview session
// // POST /api/feedback/:sessionId/analyze
// router.post('/:sessionId/analyze', userAuth, generateAndSaveFeedback);

// router.get('/:interviewId', userAuth, getFeedback);

// // You could add other feedback routes here later, e.g., GET /feedback/:sessionId
// export default router;


///// add the rate limiter middleware to the feedback routes to prevent abuse of the AI feedback generation feature



import express from 'express';
import { generateAndSaveFeedback, getFeedback } from '../controllers/feedbackController.js';
import userAuth from '../middlewares/userAuth.js';
import { feedbackLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Generate and save feedback for a session (AI-heavy — needs rate limiting)
router.post('/:sessionId/analyze', userAuth, feedbackLimiter, generateAndSaveFeedback);

// Get feedback for an interview
router.get('/:interviewId', userAuth, getFeedback);

export default router;