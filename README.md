# Express TypeScript API Server

一个基于 Express.js 和 TypeScript 的现代 RESTful API 服务器。

## 项目特性

- ✅ TypeScript 支持
- ✅ Express.js 框架
- ✅ 安全中间件 (Helmet, CORS)
- ✅ 请求日志 (Morgan)
- ✅ 错误处理中间件
- ✅ 环境变量配置
- ✅ 路径别名
- ✅ 热重载开发环境
- ✅ 数据压缩
- ✅ 请求频率限制
- ✅ 结构化响应格式

## 项目结构

```
src/
├── app.ts              # Express 应用配置
├── server.ts           # 服务器入口文件
├── config/             # 配置文件
│   └── index.ts
├── controllers/        # 控制器层
│   └── userController.ts
├── middleware/         # 中间件
│   ├── errorHandler.ts
│   └── notFoundHandler.ts
├── routes/             # 路由定义
│   ├── index.ts
│   └── userRoutes.ts
├── services/           # 业务逻辑层
│   └── userService.ts
├── types/              # TypeScript 类型定义
│   └── index.ts
└── utils/              # 工具函数
    ├── response.ts
    └── validation.ts
```

## 安装依赖

```bash
pnpm install
```

## 环境配置

项目支持多环境配置，会根据 `NODE_ENV` 自动加载对应的环境文件：

### 环境文件优先级
1. `.env.{NODE_ENV}.local` (最高优先级，不应提交到版本控制)
2. `.env.{NODE_ENV}` (环境特定配置)
3. `.env.local` (本地覆盖，不应提交到版本控制)
4. `.env` (默认配置，最低优先级)

### 可用环境
- **development** - 开发环境 (端口: 3000, 宽松的rate limit)
- **test** - 测试环境 (端口: 3001, 严格的rate limit)
- **staging** - 预发布环境 (端口: 4000)
- **production** - 生产环境 (端口: 8080, 使用环境变量)

### 环境切换命令
```bash
# 开发环境
pnpm dev

# 测试环境  
pnpm dev:test

# 预发布环境
pnpm dev:staging

# 生产环境构建和运行
pnpm build
pnpm start:production
```

复制 `.env.example` 到 `.env` 并根据需要修改配置：

```bash
cp .env.example .env
```

## 运行项目

### 开发模式
```bash
pnpm dev
```

### 构建项目
```bash
pnpm build
```

### 生产模式
```bash
pnpm start
```

## API 端点

### 健康检查
- `GET /health` - 服务器健康状态

### 用户管理
- `GET /api/v1/users` - 获取所有用户
- `GET /api/v1/users/:id` - 根据ID获取用户
- `POST /api/v1/users` - 创建新用户
- `PUT /api/v1/users/:id` - 更新用户信息
- `DELETE /api/v1/users/:id` - 删除用户

## 响应格式

### 成功响应
```json
{
  "success": true,
  "message": "操作成功",
  "data": { ... },
  "timestamp": "2025-08-05T10:00:00.000Z"
}
```

### 错误响应
```json
{
  "success": false,
  "message": "错误描述",
  "error": "详细错误信息",
  "timestamp": "2025-08-05T10:00:00.000Z"
}
```

## 开发规范

- 使用 TypeScript 进行类型检查
- 遵循 RESTful API 设计原则
- 统一的错误处理和响应格式
- 代码模块化，职责分离
- 环境变量管理配置信息
