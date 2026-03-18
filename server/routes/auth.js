/**
 * 认证路由
 * 用户注册、登录、登出
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../database/db');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 验证输入
        if (!username || !email || !password) {
            return res.status(400).json({ error: '请填写所有必填字段' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: '密码至少6位' });
        }

        // 检查用户是否已存在
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: '该邮箱已被注册' });
        }

        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return res.status(400).json({ error: '该用户名已被使用' });
        }

        // 加密密码
        const passwordHash = await bcrypt.hash(password, 10);

        // 创建用户
        const result = await User.create(username, email, passwordHash);

        // 生成 token
        const user = await User.findById(result.id);
        const token = generateToken(user);

        res.status(201).json({
            message: '注册成功',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error('注册错误:', error);
        res.status(500).json({ error: '注册失败，请稍后重试' });
    }
});

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 验证输入
        if (!email || !password) {
            return res.status(400).json({ error: '请填写邮箱和密码' });
        }

        // 查找用户
        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 验证密码
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 生成 token
        const token = generateToken(user);

        res.json({
            message: '登录成功',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error('登录错误:', error);
        res.status(500).json({ error: '登录失败，请稍后重试' });
    }
});

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
router.get('/me', async (req, res) => {
    try {
        // 这个路由需要认证中间件
        // 由主服务器添加认证中间件
        res.json({ user: req.user });
    } catch (error) {
        res.status(500).json({ error: '获取用户信息失败' });
    }
});

module.exports = router;
