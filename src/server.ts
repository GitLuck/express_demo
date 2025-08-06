import { loadEnvironment, validateEnvironment } from './config/environment';
import { config } from './config';
import { redisService } from './config/redis';
import app from './app';

// Load environment configuration before anything else
loadEnvironment();
validateEnvironment();

const PORT = config.app.port;

// Initialize Redis connection
async function startServer() {
  try {
    // Connect to Redis
    await redisService.connect();
    
    // Start the HTTP server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} in ${config.app.env} mode`);
      console.log(`📚 API documentation available at http://localhost:${PORT}/api/${config.app.apiVersion}`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`${signal} received. Shutting down gracefully...`);
      
      // Close HTTP server
      server.close(async () => {
        console.log('HTTP server closed');
        
        // Disconnect from Redis
        try {
          await redisService.disconnect();
        } catch (error) {
          console.error('Error disconnecting from Redis:', error);
        }
        
        console.log('Process terminated');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
