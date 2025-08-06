import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';
import path from 'path';
import fs from 'fs';

// 模拟环境加载顺序
const nodeEnv = 'development';
const envFiles = [
  `.env.${nodeEnv}.local.test`,  // 最高优先级
  `.env.${nodeEnv}.test`,        // 较低优先级
];

console.log('🧪 Testing environment variable priority...\n');

// 清除现有的环境变量
delete process.env.API_VERSION;
delete process.env.DB_NAME;

// 按顺序加载文件
envFiles.forEach(envFile => {
  const envPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(envPath)) {
    console.log(`📄 Loading: ${envFile}`);
    const config = dotenv.config({ path: envPath });
    if (!config.error) {
      dotenvExpand.expand(config);
      console.log(`   API_VERSION after loading: ${process.env.API_VERSION}`);
      console.log(`   DB_NAME after loading: ${process.env.DB_NAME}`);
    }
  }
});

console.log('\n🎯 Final values:');
console.log(`API_VERSION = ${process.env.API_VERSION}`);
console.log(`DB_NAME = ${process.env.DB_NAME}`);

// 清理测试文件
try {
  fs.unlinkSync('.env.development.test');
  fs.unlinkSync('.env.development.local.test');
  console.log('\n🧹 Test files cleaned up');
} catch (error) {
  // 忽略错误
}
