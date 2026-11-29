import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { initDb } from './config/db.js';

const PORT = Number(process.env.PORT || 8080);

async function start() {
  try {
    await initDb();
    const server = http.createServer(app);

    server.listen(PORT, () => {
    });

    const shutdown = (signal) => {
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forcing shutdown...');
        process.exit(1);
      }, 10_000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (reason) => {
      console.error('Unhandled Rejection:', reason);
    });
    process.on('uncaughtException', (err) => {
      console.error('Uncaught Exception:', err);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();