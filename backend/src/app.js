const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const env = require('./config/env');
const routes = require('./routes');
const notFoundHandler = require('./middleware/notFound.middleware');
const errorHandler = require('./middleware/errorHandler.middleware');

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {

      if (!origin) return callback(null, true);
      const allowed = env.CLIENT_URL === '*' ? ['*'] : env.CLIENT_URL.split(',');
      if (allowed.includes('*') || allowed.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, true);
    },
    credentials: true,
  })
);

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    app: 'CampusOne / CampusConnect API',
    version: '1.0.0',
    health: '/health',
    api: '/api/v1',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/public', express.static(path.join(__dirname, '../public')));

app.use('/api/v1', routes);
app.use('/api', routes);

app.use(notFoundHandler);

app.use(errorHandler);

module.exports = app;
