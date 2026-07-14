import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import transformationRouter from './routes/transformationRoutes';
import trackerRouter from './routes/trackerRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Standard middlewares
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '20mb' })); // Higher limit for handling base64 visual uploads

// API Route Mountpoints
app.use('/api/transformation', transformationRouter);
app.use('/api/tracker', trackerRouter);

// Base Health Check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Error-boundary middleware must be placed at the very end
app.use(errorHandler as any);

export default app;
