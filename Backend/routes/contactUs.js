// import { contactUS } from "../controllers/contactUs.js";
// import express from 'express';

// const contactRouter = express.Router();

// contactRouter.post('/contact-us', contactUS);

// export default contactRouter;


 

 ///  add the rate limiter middleware to the contact-us route to prevent spam and abuse



import { contactUS } from "../controllers/contactUs.js";
import express from 'express';
import { contactLimiter } from "../middlewares/rateLimiter.js";

const contactRouter = express.Router();

contactRouter.post('/contact-us', contactLimiter, contactUS);

export default contactRouter;