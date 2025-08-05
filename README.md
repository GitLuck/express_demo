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
