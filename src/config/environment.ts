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
 * Configuration interface
 */
export interface Config {
  nodeEnv: string;
  port: number;
  apiVersion: string;
  jwt: {
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  redis: {
    url: string;
    password?: string;
    host: string;
    port: number;
    db: number;
  };
  bcrypt: {
    saltRounds: number;
  };
}

/**
 * Validate required environment variables
 */
export function validateEnvironment() {
  const requiredVars = [
    'NODE_ENV',
    'PORT',
    'API_VERSION',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
    'REDIS_HOST',
    'REDIS_PORT'
  ];

  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingVars);
    process.exit(1);
  }

  console.log('✅ All required environment variables are set');
}

/**
 * Get application configuration
 */
export function getConfig(): Config {
  const nodeEnv = process.env.NODE_ENV || 'development';
  
  return {
    nodeEnv,
    port: parseInt(process.env.PORT || '3000', 10),
    apiVersion: process.env.API_VERSION || 'v1',
    jwt: {
      secret: process.env.JWT_SECRET!,
      refreshSecret: process.env.JWT_REFRESH_SECRET!,
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    redis: {
      url: process.env.REDIS_URL || `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
      password: process.env.REDIS_PASSWORD,
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      db: parseInt(process.env.REDIS_DB || '0', 10),
    },
    bcrypt: {
      saltRounds: nodeEnv === 'production' ? 12 : 10,
    },
  };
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
