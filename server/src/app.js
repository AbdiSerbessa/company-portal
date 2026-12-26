import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import settingRoutes from './routes/settingRoutes.js';
import pageContentRoutes from './routes/pageContentRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import contactInquiryRoutes from './routes/contactInquiryRoutes.js';

import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './config/openapi.js';

import passport from 'passport';
import cookieParser from 'cookie-parser';
import { configurePassport } from './config/passport.js';



const app = express();

// 1. Security & CORS
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// 2. Body & Cookie parsers (MUST come before routes)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// 3. Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// 4. API routes
app.use('/api/auth', authRoutes);
app.use('/api/inquiries', contactInquiryRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/pages', pageContentRoutes);
app.use('/api/settings', settingRoutes);


app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));


app.use(express.json());
app.use(cookieParser());

configurePassport(passport);
app.use(passport.initialize());



// 5. 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// 6. Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
  });
});

export default app;