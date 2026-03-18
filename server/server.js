/**
 * Work Summary 在线服务器
 * 支持多设备同步的 RESTful API
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const summaryRoutes = require('./routes/summary');
const { initDatabase } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors({
    origin: '*', // 允许所有来源（生产环境建议指定具体域名）
    credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// 初始化数据库
initDatabase();

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/summary', summaryRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Work Summary Server is running' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║        📋 Work Summary Server                              ║
║                                                            ║
║        Server running at: http://localhost:${PORT}         ║
║        API Base: http://localhost:${PORT}/api              ║
║                                                            ║
║        Press Ctrl+C to stop                                ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
