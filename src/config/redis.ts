import { createClient, RedisClientType } from 'redis';
import { getConfig } from './environment';
import { mockRedisService } from './mockRedis';

class RedisService {
  private client: RedisClientType | null = null;
  private isConnected = false;
  private useMockRedis = false;

  /**
   * 初始化Redis连接
   */
  async connect(): Promise<void> {
    try {
      const config = getConfig();
      
      // 在开发环境中，如果Redis不可用，使用模拟Redis
      if (config.nodeEnv === 'development') {
        try {
          this.client = createClient({
            url: config.redis.url,
            password: config.redis.password,
            socket: {
              connectTimeout: 3000,
            },
          }) as RedisClientType;

          // 尝试连接真实Redis
          await this.client.connect();
          console.log('✅ Redis connected successfully');
          this.isConnected = true;
          this.useMockRedis = false;
          
        } catch (error) {
          console.warn('⚠️  Real Redis not available, using Mock Redis for development');
          await mockRedisService.connect();
          this.isConnected = true;
          this.useMockRedis = true;
          return;
        }
      } else {
        // 生产环境必须使用真实Redis
        this.client = createClient({
          url: config.redis.url,
          password: config.redis.password,
          socket: {
            connectTimeout: 5000,
          },
        }) as RedisClientType;
        
        await this.client.connect();
        console.log('✅ Redis connected successfully');
        this.isConnected = true;
        this.useMockRedis = false;
      }

      // 监听连接事件（仅在真实Redis时）
      if (this.client && !this.useMockRedis) {
        this.client.on('connect', () => {
          console.log('🔗 Redis connecting...');
        });

        this.client.on('ready', () => {
          console.log('✅ Redis ready');
          this.isConnected = true;
        });

        this.client.on('error', (err) => {
          console.error('❌ Redis connection error:', err);
          this.isConnected = false;
        });

        this.client.on('end', () => {
          console.log('🔌 Redis connection ended');
          this.isConnected = false;
        });
      }
      
    } catch (error) {
      console.error('❌ Failed to connect to Redis:', error);
      throw error;
    }
  }

  /**
   * 断开Redis连接
   */
  async disconnect(): Promise<void> {
    if (this.useMockRedis) {
      await mockRedisService.disconnect();
      this.isConnected = false;
      return;
    }
    
    if (this.client) {
      await this.client.quit();
      this.client = null;
      this.isConnected = false;
      console.log('🔌 Redis disconnected');
    }
  }

  /**
   * 获取Redis客户端实例
   */
  getClient(): RedisClientType | typeof mockRedisService {
    if (this.useMockRedis) {
      return mockRedisService;
    }
    
    if (!this.client || !this.isConnected) {
      throw new Error('Redis client is not connected');
    }
    return this.client;
  }

  /**
   * 检查Redis连接状态
   */
  isReady(): boolean {
    if (this.useMockRedis) {
      return mockRedisService.isReady();
    }
    return this.isConnected && this.client !== null;
  }

  /**
   * 存储刷新令牌
   * @param token 刷新令牌
   * @param userId 用户ID
   * @param expiresInSeconds 过期时间（秒）
   */
  async setRefreshToken(token: string, userId: string, expiresInSeconds: number): Promise<void> {
    if (this.useMockRedis) {
      return await mockRedisService.setRefreshToken(token, userId, expiresInSeconds);
    }
    
    const client = this.getClient() as RedisClientType;
    const key = `refresh_token:${token}`;
    
    await client.setEx(key, expiresInSeconds, userId);
    
    // 同时维护用户的刷新令牌列表（用于登出时清理）
    const userTokensKey = `user_tokens:${userId}`;
    await client.sAdd(userTokensKey, token);
    await client.expire(userTokensKey, expiresInSeconds);
  }

  /**
   * 验证刷新令牌是否存在
   * @param token 刷新令牌
   * @returns 用户ID或null
   */
  async getRefreshToken(token: string): Promise<string | null> {
    if (this.useMockRedis) {
      return await mockRedisService.getRefreshToken(token);
    }
    
    const client = this.getClient() as RedisClientType;
    const key = `refresh_token:${token}`;
    
    return await client.get(key);
  }

  /**
   * 删除刷新令牌
   * @param token 刷新令牌
   * @param userId 用户ID（可选，用于从用户令牌集合中移除）
   */
  async deleteRefreshToken(token: string, userId?: string): Promise<void> {
    if (this.useMockRedis) {
      return await mockRedisService.deleteRefreshToken(token, userId);
    }
    
    const client = this.getClient() as RedisClientType;
    const key = `refresh_token:${token}`;
    
    await client.del(key);
    
    if (userId) {
      const userTokensKey = `user_tokens:${userId}`;
      await client.sRem(userTokensKey, token);
    }
  }

  /**
   * 删除用户的所有刷新令牌（用于登出所有设备）
   * @param userId 用户ID
   */
  async deleteAllUserRefreshTokens(userId: string): Promise<void> {
    if (this.useMockRedis) {
      return await mockRedisService.deleteAllUserRefreshTokens(userId);
    }
    
    const client = this.getClient() as RedisClientType;
    const userTokensKey = `user_tokens:${userId}`;
    
    // 获取用户的所有刷新令牌
    const tokens = await client.sMembers(userTokensKey);
    
    // 删除所有刷新令牌
    const pipeline = client.multi();
    for (const token of tokens) {
      pipeline.del(`refresh_token:${token}`);
    }
    pipeline.del(userTokensKey);
    
    await pipeline.exec();
  }

  /**
   * 清理过期的刷新令牌（可选的维护方法）
   */
  async cleanupExpiredTokens(): Promise<number> {
    if (this.useMockRedis) {
      return await mockRedisService.cleanupExpiredTokens();
    }
    
    const client = this.getClient() as RedisClientType;
    
    // 使用SCAN来迭代所有refresh_token键
    let cursor = '0';
    let deletedCount = 0;
    
    do {
      const result = await client.scan(cursor, {
        MATCH: 'refresh_token:*',
        COUNT: 1000
      });
      
      cursor = result.cursor;
      const keys = result.keys;
      
      for (const key of keys) {
        const ttl = await client.ttl(key);
        if (ttl === -1) {
          // TTL为-1表示key存在但没有过期时间，这不应该发生
          await client.del(key);
          deletedCount++;
        }
      }
    } while (cursor !== '0');
    
    return deletedCount;
  }
}

// 创建单例实例
export const redisService = new RedisService();

// 导出类型
export type { RedisClientType };
