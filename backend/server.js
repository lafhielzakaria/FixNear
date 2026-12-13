import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import openApiDocument from './docs/openapi.json' with { type: 'json' };
import mongoose from 'mongoose';
import authRoutes from './src/routes/auth.js';
import sectorRoutes from './src/routes/sector.js';
import siteRoutes from './src/routes/site.js';
import interventionRoutes from './src/routes/intervention.js';
import { corsMiddleware } from './src/middleware/global/cors.js';
import { jsonMiddleware } from './src/middleware/global/json.js';
import { loggerMiddleware } from './src/middleware/global/logger.js';
import { errorHandler, notFoundHandler } from './src/middleware/errors/errorHandler.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env') });

const app = express();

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

export async function startServer() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear';
  await mongoose.connect(mongoUri);

  const port = process.env.PORT || 3000;
  return app.listen(port, () => {
    console.log(`FixNear API listening on ${port}`);
  });
}

if (process.argv[1]?.endsWith('server.js')) {
  startServer().catch(error => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
}

export default app;
