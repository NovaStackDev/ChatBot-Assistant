import express from 'express';
import cors from 'cors';
import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config/config.js';
import chatRoutes from './routes/chatRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import { securityHeaders, rateLimiter, apiKeyAuth, sanitizeInput } from './middlewares/security.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Server {
  constructor() {
    this.app = express();
    this.port = config.port;
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  initializeMiddlewares() {
    // Configuración de cabeceras de seguridad
    this.app.use(securityHeaders);

    // Configuración de CORS
    this.app.use(cors({
      origin: config.corsOrigin,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'X-API-Key']
    }));

    // Analizador de cuerpo de solicitud
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Registro de solicitudes
    this.app.use((req, res, next) => {
      console.log(`${req.method} ${req.originalUrl}`);
      next();
    });
  }

  initializeRoutes() {
    // Rutas de la API
    this.app.use('/api/chat', chatRoutes);
    this.app.use('/api/health', healthRoutes);

    // Endpoint de verificación de estado para Docker
    this.app.get('/health', (req, res) => {
      res.status(200).json({ status: 'ok' });
    });

    // Health check endpoint
    this.app.get('/healthcheck', (req, res) => {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Manejar 404 para todas las demás rutas
    this.app.use('*', (req, res, next) => {
      console.log(`404 - Route not found: ${req.originalUrl}`);
      next(new Error(`La ruta ${req.originalUrl} no fue encontrada`));
    });
  }

  initializeErrorHandling() {
    // Capturar 404 y pasar al manejador de errores
    this.app.use(notFoundHandler);

    // Manejador global de errores
    this.app.use(errorHandler);
  }

  start() {
    // Crear servidor HTTP o HTTPS según la configuración
    let server;

    if (config.https.enabled) {
      try {
        const httpsOptions = {
          key: fs.readFileSync(config.https.options.key),
          cert: fs.readFileSync(config.https.options.cert)
        };
        server = https.createServer(httpsOptions, this.app);
        console.log('HTTPS server configured');
      } catch (error) {
        console.warn('Failed to configure HTTPS, falling back to HTTP', error);
        server = http.createServer(this.app);
      }
    } else {
      server = http.createServer(this.app);
    }

    // Iniciar escucha
    server.listen(this.port, () => {
      console.log(`Server is running in ${config.nodeEnv} mode on port ${this.port}`);
      console.log(`CORS configured for: ${config.corsOrigin}`);
      if (!config.https.enabled) {
        console.warn('⚠️  Running in HTTP mode. For production, please enable HTTPS.');
      }
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection:', err);
      // Close server & exit process
      server.close(() => process.exit(1));
    });
  }
}

// Crear e iniciar el servidor
const server = new Server();
server.start();
