require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const eventsRouter = require('./routes/events');
const adminRouter = require('./routes/admin');

const requiredEnvVars = ['MONGODB_URI', 'ADMIN_PASSWORD', 'SESSION_SECRET'];
const missingEnvVars = requiredEnvVars.filter((name) => !process.env[name]);
if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Trust reverse proxy headers (e.g., Railway) for secure cookie detection
app.set('trust proxy', 1);

app.use(express.json());
app.use(cookieParser(process.env.SESSION_SECRET));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/events', eventsRouter);
app.use('/api/admin', adminRouter);

// Return 404 JSON for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'المسار غير موجود' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'تنسيق البيانات المرسلة غير صالح' });
  }
  return res.status(500).json({ message: 'حدث خطأ غير متوقع في الخادم' });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Hader server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
