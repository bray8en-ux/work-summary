/**
 * 总结路由
 * 生成工作总结报告
 */

const express = require('express');
const { Task, Summary } = require('../database/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(auth);

/**
 * 生成日结
 * GET /api/summary/daily
 */
router.get('/daily', async (req, res) => {
    try {
        const tasks = await Task.findAll(req.user.id);
        const completed = tasks.filter(t => t.status === 'completed');
        const pending = tasks.filter(t => t.status === 'pending');

        const today = new Date().toLocaleDateString('zh-CN');

        let content = `# Daily Work Summary - ${today}\n\n`;
        content += `## ✅ 已完成任务 (${completed.length})\n\n`;
        completed.forEach(t => {
            content += `- ${t.title}\n`;
        });
        if (completed.length === 0) content += `暂无\n`;

        content += `\n## ⏳ 待办任务 (${pending.length})\n\n`;
        pending.forEach(t => {
            const priority = { high: '🔴', medium: '🟡', low: '🟢' }[t.priority];
            content += `- ${priority} ${t.title}\n`;
        });

        content += `\n## 📊 今日统计\n\n`;
        content += `- 已完成: ${completed.length}\n`;
        content += `- 待办: ${pending.length}\n`;
        content += `- 完成率: ${tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0}%\n`;

        // 保存到数据库
        await Summary.create(req.user.id, 'daily', content);

        res.json({ type: 'daily', content });
    } catch (error) {
        console.error('生成日结错误:', error);
        res.status(500).json({ error: '生成日结失败' });
    }
});

/**
 * 生成周结
 * GET /api/summary/weekly
 */
router.get('/weekly', async (req, res) => {
    try {
        const tasks = await Task.findAll(req.user.id);
        const stats = await Task.getStats(req.user.id);
        const today = new Date().toLocaleDateString('zh-CN');

        let content = `# Weekly Work Summary - ${today}\n\n`;
        content += `## 📈 本周概览\n\n`;
        content += `- 完成任务: ${stats.completed}\n`;
        content += `- 总任务: ${stats.total}\n`;
        content += `- 完成率: ${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%\n`;

        content += `\n## 🎯 本周成就\n\n`;
        const completed = tasks.filter(t => t.status === 'completed');
        completed.slice(0, 10).forEach(t => {
            content += `- ${t.title}\n`;
        });

        content += `\n## ⏳ 遗留待办\n\n`;
        const pending = tasks.filter(t => t.status === 'pending');
        pending.slice(0, 10).forEach(t => {
            content += `- ${t.title}\n`;
        });

        await Summary.create(req.user.id, 'weekly', content);

        res.json({ type: 'weekly', content });
    } catch (error) {
        console.error('生成周结错误:', error);
        res.status(500).json({ error: '生成周结失败' });
    }
});

/**
 * 生成月结
 * GET /api/summary/monthly
 */
router.get('/monthly', async (req, res) => {
    try {
        const stats = await Task.getStats(req.user.id);
        const today = new Date().toLocaleDateString('zh-CN');

        let content = `# Monthly Work Summary - ${today}\n\n`;
        content += `## 📊 月度指标\n\n`;
        content += `- 总任务: ${stats.total}\n`;
        content += `- 完成: ${stats.completed}\n`;
        content += `- 待办: ${stats.pending}\n`;
        content += `- 完成率: ${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%\n`;

        await Summary.create(req.user.id, 'monthly', content);

        res.json({ type: 'monthly', content });
    } catch (error) {
        console.error('生成月结错误:', error);
        res.status(500).json({ error: '生成月结失败' });
    }
});

/**
 * 生成年结
 * GET /api/summary/yearly
 */
router.get('/yearly', async (req, res) => {
    try {
        const stats = await Task.getStats(req.user.id);
        const today = new Date().toLocaleDateString('zh-CN');

        let content = `# Yearly Work Summary - ${today}\n\n`;
        content += `## 🏆 年度成就\n\n`;
        content += `- 总任务: ${stats.total}\n`;
        content += `- 完成: ${stats.completed}\n`;
        content += `- 完成率: ${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%\n`;

        await Summary.create(req.user.id, 'yearly', content);

        res.json({ type: 'yearly', content });
    } catch (error) {
        console.error('生成年结错误:', error);
        res.status(500).json({ error: '生成年结失败' });
    }
});

module.exports = router;
