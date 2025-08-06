import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';
import path from 'path';
import fs from 'fs';

/**
 * Load environment variables based on NODE_ENV
 * Priority order:
 * 1. .env.{NODE_ENV}.local (highest priority, should not be committed)
 * 2. .env.{NODE_ENV}
 * 3. .env.local (should not be committed)
 * 4. .env (lowest priority)
 */
export function loadEnvironment() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const envFiles = [
    `.env.${nodeEnv}.local`,
    `.env.${nodeEnv}`,
    '.env.local',
    '.env'
  ];

  // Load environment files in order
  envFiles.forEach(envFile => {
    const envPath = path.resolve(process.cwd(), envFile);
    if (fs.existsSync(envPath)) {
      console.log(`📄 Loading environment from: ${envFile}`);
      const config = dotenv.config({ path: envPath });
      if (config.error) {
        console.warn(`⚠️  Warning loading ${envFile}:`, config.error.message);
      } else {
        // Enable variable expansion (${VAR} syntax)
        dotenvExpand.expand(config);
      }
    }
  });

  // Log current environment
  console.log(`🌍 Environment: ${nodeEnv}`);
  console.log(`🚀 Port: ${process.env.PORT}`);
}

/**
 * Validate required environment variables
 */
export function validateEnvironment() {
  const requiredVars = [
    'NODE_ENV',
    'PORT',
    'API_VERSION'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingVars);
    process.exit(1);
  }

  console.log('✅ All required environment variables are set');
}

/**
 * Get environment-specific configuration
 */
export function getEnvironmentConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  
  return {
    isDevelopment: nodeEnv === 'development',
    isTest: nodeEnv === 'test',
    isStaging: nodeEnv === 'staging',
    isProduction: nodeEnv === 'production',
    nodeEnv
  };
}
