import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { StatusCodes } from 'http-status-codes';
import config from '../config/config.js';

// Security headers middleware
export const securityHeaders = [
  // Prevent clickjacking
  helmet.frameguard({ action: 'deny' }),
  
  // Set security headers
  helmet.hsts({
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }),
  
  // Prevent MIME type sniffing
  helmet.noSniff(),
  
  // Remove X-Powered-By header
  helmet.hidePoweredBy(),
  
  // Add XSS protection
  helmet.xssFilter(),
  
  // Configure Content Security Policy
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  })
];

// Rate limiting middleware
export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { 
    status: 'error',
    message: 'Too many requests, please try again later.'
  }
});

// API key authentication middleware
export const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey || apiKey !== config.apiKey) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      status: 'error',
      message: 'Invalid or missing API key'
    });
  }
  
  next();
};

// Sanitize input middleware
export const sanitizeInput = (req, res, next) => {
  try {
    // Sanitize query parameters
    if (req.query) {
      Object.keys(req.query).forEach(key => {
        if (req.query[key] && typeof req.query[key] === 'string') {
          req.query[key] = req.query[key].trim();
        }
      });
    }
    
    // Sanitize body parameters
    if (req.body) {
      Object.keys(req.body).forEach(key => {
        if (req.body[key] && typeof req.body[key] === 'string') {
          req.body[key] = req.body[key].trim();
        }
      });
    }
    
    next();
  } catch (error) {
    console.error('Error in sanitizeInput:', error);
    next(); // Continue to next middleware even if sanitization fails
  }
};
