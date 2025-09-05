const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const ticketRoutes = require('./routes/ticket');
const userRoutes = require('./routes/user');
const userMe = require('./routes/userme');
const autdit = require('./routes/audit');
const Dashboard = require('./routes/dashboard');
const ticketAudit = require('./routes/tickets.audit');
const cors = require('cors'); 
const path = require('path');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
dotenv.config();

const app = express();
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());
// Connect to MongoDB
mongoose.set('strictQuery', true);
mongoose.connect(process.env.MONGO_URI, {
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('MongoDB connection error:', err);
});

  app.use('/uploads', express.static(path.join(__dirname, uploadDir)));

  app.get('/', (req, res) => {res.send('Hello World');});

  app.use('/auth', authRoutes); // Use auth routes

  app.use('/api/tickets', ticketRoutes);

  app.use('/api/users', userRoutes);

  app.use('/api', userMe);

  app.use('/api/audit', autdit);

  app.use('/api/tickets', ticketAudit);

  app.use('/api/dashboard', Dashboard);

module.exports = app;