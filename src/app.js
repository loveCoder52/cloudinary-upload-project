import express from 'express';
import dotenv from 'dotenv'
import cors from 'cors'
import { connectDB } from './config/index.js';
import imageRoutes from './routes/image.routes.js';

const app = express();

dotenv.config({
    path: '.env'
})

connectDB();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/images', imageRoutes);

export default app;