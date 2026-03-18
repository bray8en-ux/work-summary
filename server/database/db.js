/**
 * 数据库模块
 * 使用 SQLite 存储用户、任务和总结数据
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// 数据库路径配置 - 支持Render持久化存储
let dbPath, dbDir;

if (process.env.RENDER) {
    // Render环境：使用持久化磁盘
    dbDir = '/opt/render/project/data';
    dbPath = path.join(dbDir, 'work.db');
} else {
    // 本地环境
    dbPath = path.join(__dirname, 'work.db');
    dbDir = path.dirname(dbPath);
}

// 确保数据库目录存在
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// 创建数据库连接
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('数据库连接失败:', err.message);
    } else {
        console.log('✓ 数据库连接成功');
        initTables();
    }
});

/**
 * 初始化数据表
 */
function initTables() {
    // 用户表
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('创建用户表失败:', err.message);
        else console.log('✓ 用户表已就绪');
    });

    // 任务表
    db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            priority TEXT DEFAULT 'medium',
            category TEXT DEFAULT 'work',
            status TEXT DEFAULT 'pending',
            due_date TEXT,
            tags TEXT DEFAULT '[]',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            completed_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `, (err) => {
        if (err) console.error('创建任务表失败:', err.message);
        else console.log('✓ 任务表已就绪');
    });

    // 总结表
    db.run(`
        CREATE TABLE IF NOT EXISTS summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `, (err) => {
        if (err) console.error('创建总结表失败:', err.message);
        else console.log('✓ 总结表已就绪');
    });
}

/**
 * 数据库查询辅助函数
 */
function query(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

/**
 * 用户操作
 */
const User = {
    create: (username, email, passwordHash) => {
        return run(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, passwordHash]
        );
    },

    findByEmail: (email) => {
        return get('SELECT * FROM users WHERE email = ?', [email]);
    },

    findByUsername: (username) => {
        return get('SELECT * FROM users WHERE username = ?', [username]);
    },

    findById: (id) => {
        return get('SELECT * FROM users WHERE id = ?', [id]);
    }
};

/**
 * 任务操作
 */
const Task = {
    create: (userId, taskData) => {
        return run(
            `INSERT INTO tasks (user_id, title, description, priority, category, due_date, tags)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, taskData.title, taskData.description || '', taskData.priority || 'medium',
             taskData.category || 'work', taskData.due_date || null, JSON.stringify(taskData.tags || [])]
        );
    },

    findAll: (userId) => {
        return query(
            'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
    },

    findById: (id, userId) => {
        return get('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    },

    update: (id, userId, data) => {
        const fields = [];
        const values = [];

        Object.keys(data).forEach(key => {
            if (key === 'tags') {
                fields.push(`${key} = ?`);
                values.push(JSON.stringify(data[key]));
            } else {
                fields.push(`${key} = ?`);
                values.push(data[key]);
            }
        });

        values.push(id, userId);

        return run(
            `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
            values
        );
    },

    delete: (id, userId) => {
        return run('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    },

    complete: (id, userId) => {
        return run(
            'UPDATE tasks SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
            ['completed', id, userId]
        );
    },

    getStats: (userId) => {
        return get(`
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
            FROM tasks WHERE user_id = ?
        `, [userId]);
    }
};

/**
 * 总结操作
 */
const Summary = {
    create: (userId, type, content) => {
        return run(
            'INSERT INTO summaries (user_id, type, content) VALUES (?, ?, ?)',
            [userId, type, content]
        );
    },

    findByType: (userId, type) => {
        return query(
            'SELECT * FROM summaries WHERE user_id = ? AND type = ? ORDER BY created_at DESC LIMIT 10',
            [userId, type]
        );
    }
};

module.exports = {
    db,
    query,
    run,
    get,
    initDatabase: initTables,
    User,
    Task,
    Summary
};
