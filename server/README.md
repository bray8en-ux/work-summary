# Work Summary 在线服务器

支持多设备同步的 Work Summary 后端服务器。

## 安装

```bash
cd server
npm install
```

## 启动

```bash
npm start
```

服务器将在 http://localhost:3000 启动

## API 端点

### 认证

- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录

### 任务

- `GET /api/tasks` - 获取所有任务
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务
- `POST /api/tasks/:id/complete` - 完成任务

### 总结

- `GET /api/summary/daily` - 生成日结
- `GET /api/summary/weekly` - 生成周结
- `GET /api/summary/monthly` - 生成月结
- `GET /api/summary/yearly` - 生成年结

## 部署

可以部署到以下平台：

- **Render**: https://render.com
- **Vercel**: https://vercel.com
- **Railway**: https://railway.app

部署后需要修改前端 dashboard-online.html 中的 API 地址。
