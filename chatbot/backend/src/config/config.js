import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export default {
  // Server Configuration
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Security
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  apiKey: process.env.API_KEY || 'dev_key',
  
  // Rate Limiting
  rateLimit: {
    windowMs: process.env.RATE_LIMIT_WINDOW_MS ? parseInt(process.env.RATE_LIMIT_WINDOW_MS) : 15 * 60 * 1000, // 15 minutes
    max: process.env.RATE_LIMIT_MAX ? parseInt(process.env.RATE_LIMIT_MAX) : 100
  },
  
  // HTTPS Configuration
  https: {
    enabled: process.env.HTTPS_ENABLED === 'true',
    options: process.env.HTTPS_ENABLED === 'true' ? {
      cert: process.env.SSL_CERT_PATH,
      key: process.env.SSL_KEY_PATH
    } : null
  },
  
  // Paths
  paths: {
    questions: path.resolve(__dirname, '../../data/questions.json')
  }
};
