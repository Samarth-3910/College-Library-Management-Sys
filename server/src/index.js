import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import './db/database.js';
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'College Library Management System API',
    phase: 'Phase 1 MVP (35% Completion)',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`CLMS Phase 1 API running on http://localhost:${PORT}`);
});
