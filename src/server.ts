import { loadEnvironment, validateEnvironment } from './config/environment';
import { config } from './config';
import app from './app';

// Load environment configuration before anything else
loadEnvironment();
validateEnvironment();

const PORT = config.app.port;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${config.app.env} mode`);
  console.log(`📚 API documentation available at http://localhost:${PORT}/api/${config.app.apiVersion}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

export default server;
