/**
 * 内存模拟Redis服务 - 仅用于开发和测试
 * 在生产环境中应该使用真实的Redis服务器
 */
class MockRedisService {
  private storage = new Map<string, { value: string; expiry: number }>();
  private sets = new Map<string, Set<string>>();

  async connect(): Promise<void> {
    console.log('🔧 Using Mock Redis Service (for development)');
    console.log('✅ Mock Redis connected successfully');
  }

  async disconnect(): Promise<void> {
    this.storage.clear();
    this.sets.clear();
    console.log('🔌 Mock Redis disconnected');
  }

  isReady(): boolean {
    return true;
  }

  getClient() {
    return this; // 返回自身作为客户端
  }

  /**
   * 模拟Redis的setEx命令
   */
  async setEx(key: string, seconds: number, value: string): Promise<void> {
    const expiry = Date.now() + (seconds * 1000);
    this.storage.set(key, { value, expiry });
  }

  /**
   * 模拟Redis的get命令
   */
  async get(key: string): Promise<string | null> {
    const item = this.storage.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.storage.delete(key);
      return null;
    }
    
    return item.value;
  }

  /**
   * 模拟Redis的del命令
   */
  async del(key: string): Promise<void> {
    this.storage.delete(key);
  }

  /**
   * 模拟Redis的sAdd命令
   */
  async sAdd(key: string, value: string): Promise<void> {
    if (!this.sets.has(key)) {
      this.sets.set(key, new Set());
    }
    this.sets.get(key)!.add(value);
  }

  /**
   * 模拟Redis的sRem命令
   */
  async sRem(key: string, value: string): Promise<void> {
    const set = this.sets.get(key);
    if (set) {
      set.delete(value);
      if (set.size === 0) {
        this.sets.delete(key);
      }
    }
  }

  /**
   * 模拟Redis的sMembers命令
   */
  async sMembers(key: string): Promise<string[]> {
    const set = this.sets.get(key);
    return set ? Array.from(set) : [];
  }

  /**
   * 模拟Redis的expire命令
   */
  async expire(_key: string, _seconds: number): Promise<void> {
    // 对于集合，我们简单地忽略过期时间
    // 在真实的Redis中，这会设置整个集合的过期时间
  }

  /**
   * 模拟Redis的multi命令
   */
  multi() {
    return {
      del: (key: string) => this.del(key),
      exec: async () => {
        // 简单实现，在真实环境中这是事务性的
        return [];
      }
    };
  }

  /**
   * 模拟Redis的scan命令
   */
  async scan(_cursor: string, options: { MATCH: string; COUNT: number }) {
    const keys = Array.from(this.storage.keys()).filter(key => 
      key.match(options.MATCH.replace('*', '.*'))
    );
    
    return {
      cursor: '0',
      keys: keys
    };
  }

  /**
   * 模拟Redis的ttl命令
   */
  async ttl(key: string): Promise<number> {
    const item = this.storage.get(key);
    if (!item) return -2; // key不存在
    
    const remaining = Math.floor((item.expiry - Date.now()) / 1000);
    return remaining > 0 ? remaining : -1;
  }

  // Redis服务的包装方法
  async setRefreshToken(token: string, userId: string, expiresInSeconds: number): Promise<void> {
    const key = `refresh_token:${token}`;
    await this.setEx(key, expiresInSeconds, userId);
    
    const userTokensKey = `user_tokens:${userId}`;
    await this.sAdd(userTokensKey, token);
  }

  async getRefreshToken(token: string): Promise<string | null> {
    const key = `refresh_token:${token}`;
    return await this.get(key);
  }

  async deleteRefreshToken(token: string, userId?: string): Promise<void> {
    const key = `refresh_token:${token}`;
    await this.del(key);
    
    if (userId) {
      const userTokensKey = `user_tokens:${userId}`;
      await this.sRem(userTokensKey, token);
    }
  }

  async deleteAllUserRefreshTokens(userId: string): Promise<void> {
    const userTokensKey = `user_tokens:${userId}`;
    const tokens = await this.sMembers(userTokensKey);
    
    for (const token of tokens) {
      await this.del(`refresh_token:${token}`);
    }
    await this.del(userTokensKey);
  }

  async cleanupExpiredTokens(): Promise<number> {
    let deletedCount = 0;
    for (const [key, item] of this.storage.entries()) {
      if (Date.now() > item.expiry) {
        this.storage.delete(key);
        deletedCount++;
      }
    }
    return deletedCount;
  }
}

// 创建模拟Redis服务实例
export const mockRedisService = new MockRedisService();
