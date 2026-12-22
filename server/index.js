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
import consoleRoutes from './routes/console.js';
import staffRoutes from './routes/staff.js';
import catalogRoutes from './routes/catalog.js';

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
app.set('io', io);
app.use(helmet(), cors({ origin: process.env.CLIENT_URL }), express.json());
app.use('/api/auth', authRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/org', orgRoutes);
app.use('/api/console', consoleRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/catalog', catalogRoutes);
io.on('connection', s => s.on('watch', id => { s.rooms.forEach(x => x !== s.id && s.leave(x)); s.join(id); }));

await connectDB();
server.listen(process.env.PORT, () => console.log('API running on port ' + process.env.PORT));
