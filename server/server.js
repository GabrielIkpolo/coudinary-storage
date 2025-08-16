import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fileRoutes from './routes/fileRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) || '*',
}));

app.use(express.json());

// Static: serve local uploads
const fileStoragePath = path.join(process.cwd(), 'file-storage');
app.use('/uploads', express.static(fileStoragePath));

// Routes
app.use('/api', fileRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'File upload API is running' });
});

// Error handler (last)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

export default app;