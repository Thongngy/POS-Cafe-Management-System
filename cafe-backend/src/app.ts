import express from 'express';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend directory or current working directory
dotenv.config();
dotenv.config({ path: path.join(__dirname, '../.env') });

import cors from 'cors';
import authRoutes from './routes/auth.routes';
import menuRoutes from './routes/menu.routes';
import tablesRoutes from './routes/tables.routes';
import ordersRoutes from './routes/orders.routes';
import inventoryRoutes from './routes/inventory.routes';
import staffRoutes from './routes/staff.routes';
import reportsRoutes from './routes/reports.routes';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

import locationsRoutes from './routes/locations.routes';
import modifiersRoutes from './routes/modifiers.routes';

import settingsRoutes from './routes/settings.routes';
import wifiRoutes from './routes/wifi.routes';

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/modifiers', modifiersRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/wifi', wifiRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
