const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const setupSockets = require('./sockets');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL === '*' ? '*' : env.CLIENT_URL.split(','),
    methods: ['GET', 'POST'],
    credentials: true
  }
});

setupSockets(io);

app.set('io', io);

const startServer = async () => {
  await connectDB();

  server.listen(env.PORT, () => {
    console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

startServer();

module.exports = { server, io };
