/**
 * 任务路由
 * 任务的 CRUD 操作
 */

const express = require('express');
const { Task } = require('../database/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(auth);

/**
 * 获取所有任务
 * GET /api/tasks
 */
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.findAll(req.user.id);
        res.json({ tasks });
    } catch (error) {
        console.error('获取任务错误:', error);
        res.status(500).json({ error: '获取任务失败' });
    }
});

/**
 * 创建任务
 * POST /api/tasks
 */
router.post('/', async (req, res) => {
    try {
        const { title, description, priority, category, due_date, tags } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ error: '任务标题不能为空' });
        }

        const taskData = {
            title: title.trim(),
            description: description || '',
            priority: priority || 'medium',
            category: category || 'work',
            due_date: due_date || null,
            tags: tags || []
        };

        const result = await Task.create(req.user.id, taskData);

        res.status(201).json({
            message: '任务创建成功',
            task: { id: result.id, ...taskData }
        });
    } catch (error) {
        console.error('创建任务错误:', error);
        res.status(500).json({ error: '创建任务失败' });
    }
});

/**
 * 获取单个任务
 * GET /api/tasks/:id
 */
router.get('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id, req.user.id);

        if (!task) {
            return res.status(404).json({ error: '任务不存在' });
        }

        res.json({ task });
    } catch (error) {
        console.error('获取任务错误:', error);
        res.status(500).json({ error: '获取任务失败' });
    }
});

/**
 * 更新任务
 * PUT /api/tasks/:id
 */
router.put('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id, req.user.id);

        if (!task) {
            return res.status(404).json({ error: '任务不存在' });
        }

        const allowedFields = ['title', 'description', 'priority', 'category', 'due_date', 'tags'];
        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        await Task.update(req.params.id, req.user.id, updates);

        res.json({ message: '任务更新成功' });
    } catch (error) {
        console.error('更新任务错误:', error);
        res.status(500).json({ error: '更新任务失败' });
    }
});

/**
 * 完成任务
 * POST /api/tasks/:id/complete
 */
router.post('/:id/complete', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id, req.user.id);

        if (!task) {
            return res.status(404).json({ error: '任务不存在' });
        }

        if (task.status === 'completed') {
            // 如果已完成，则恢复为待办
            await Task.update(req.params.id, req.user.id, {
                status: 'pending',
                completed_at: null
            });
        } else {
            // 完成任务
            await Task.complete(req.params.id, req.user.id);
        }

        res.json({ message: '任务状态已更新' });
    } catch (error) {
        console.error('完成任务错误:', error);
        res.status(500).json({ error: '更新任务状态失败' });
    }
});

/**
 * 删除任务
 * DELETE /api/tasks/:id
 */
router.delete('/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id, req.user.id);

        if (!task) {
            return res.status(404).json({ error: '任务不存在' });
        }

        await Task.delete(req.params.id, req.user.id);

        res.json({ message: '任务已删除' });
    } catch (error) {
        console.error('删除任务错误:', error);
        res.status(500).json({ error: '删除任务失败' });
    }
});

/**
 * 获取任务统计
 * GET /api/tasks/stats/summary
 */
router.get('/stats/summary', async (req, res) => {
    try {
        const stats = await Task.getStats(req.user.id);
        res.json(stats);
    } catch (error) {
        console.error('获取统计错误:', error);
        res.status(500).json({ error: '获取统计失败' });
    }
});

module.exports = router;
