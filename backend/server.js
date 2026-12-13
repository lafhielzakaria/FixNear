import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import openApiDocument from './docs/openapi.json' with { type: 'json' };

import authRoutes from './src/routes/auth.js';
import sectorRoutes from './src/routes/sector.js';
import siteRoutes from './src/routes/site.js';
import interventionRoutes from './src/routes/intervention.js';

import { corsMiddleware } from './src/middleware/global/cors.js';
import { jsonMiddleware } from './src/middleware/global/json.js';
import { loggerMiddleware } from './src/middleware/global/logger.js';
import {
  errorHandler,
  notFoundHandler
} from './src/middleware/errors/errorHandler.js';

dotenv.config({ path: '../.env' });

const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear';

app.use(corsMiddleware);
app.use(jsonMiddleware);
app.use(loggerMiddleware);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/sectors', sectorRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/interventions', interventionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');

    app.listen(PORT, () => {
      console.log(`FixNear API running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  });

export default app;
