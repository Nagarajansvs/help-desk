import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { getClientUrl } from './utils/getClientUrl.js';

const app = express();

// On Render, requests pass through proxies before they reach us. This is how many of them
// to trust, so req.ip is the visitor's real address. The rate limits need that.
// Locally there is no proxy, so it is off.
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || false);

// Middleware: runs on every request, from top to bottom
app.use(helmet()); // adds security headers to responses
app.use(cors({ origin: getClientUrl() })); // lets only our frontend call this API from a browser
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
