import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './src/routes/auth.js';
import { corsMiddleware } from './src/middleware/global/cors.js';
import { jsonMiddleware } from './src/middleware/global/json.js';
import { loggerMiddleware } from './src/middleware/global/logger.js';
import { errorHandler, notFoundHandler } from './src/middleware/errors/errorHandler.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env') });

const app = express();

// Global middlewares
app.use(corsMiddleware);
app.use(jsonMiddleware);
app.use(loggerMiddleware);

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

// Router-level routes
app.use('/api/auth', authRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export async function startServer() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear';
  await mongoose.connect(mongoUri);

  const port = process.env.PORT || 3000;
  return app.listen(port, () => {
    console.log(`FixNear authentication API listening on ${port}`);
  });
}

if (process.argv[1]?.endsWith('server.js')) {
  startServer().catch(error => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
}

export default app;
