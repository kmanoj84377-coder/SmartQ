import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import queueRoutes from './routes/queue.js';
import orgRoutes from './routes/org.js';
import reportRoutes from './routes/reports.js';
import AuditLog from './models/AuditLog.js';
import checkinRoutes from './routes/checkin.js';
import appointmentRoutes from './routes/appointments.js';
import consoleRoutes from './routes/console.js';
import staffRoutes from './routes/staff.js';
import catalogRoutes from './routes/catalog.js';

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
app.set('io', io);
app.use(helmet(), cors({ origin: process.env.CLIENT_URL }), express.json());
app.use((req, res, next) => {
  res.on('finish', () => {
    if (req.user && req.method !== 'GET' && res.statusCode < 400)
      AuditLog.create({ user: req.user.id, action: `${req.method} ${req.originalUrl}` }).catch(console.error);
  });
  next();
});
app.use('/api/reports', reportRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/org', orgRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/console', consoleRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/catalog', catalogRoutes);
io.on('connection', s => s.on('watch', id => { s.rooms.forEach(x => x !== s.id && s.leave(x)); s.join(id); }));

await connectDB();
server.listen(process.env.PORT, () => console.log('API running on port ' + process.env.PORT));

