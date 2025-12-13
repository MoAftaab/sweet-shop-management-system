import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import sweetsRoutes from './routes/sweets';
import cartRoutes from './routes/cart';

const app = express();

app.use(cors());
app.use(express.json());


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sweets', sweetsRoutes);
app.use('/api/cart', cartRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

export default app;
