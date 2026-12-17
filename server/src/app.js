import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Middleware: runs on every request, from top to bottom
app.use(helmet()); // adds security headers to responses
app.use(cors({ origin: process.env.CLIENT_URL })); // lets our frontend call this API
app.use(express.json()); // turns a JSON request body into req.body

// Routes
app.get('/api/health', (req, res) => {
  res.json({ message: 'API is running' });
});
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/dashboard', dashboardRoutes);

// These must stay last
app.use(notFound);
app.use(errorHandler);

export default app;
