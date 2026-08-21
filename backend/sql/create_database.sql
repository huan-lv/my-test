-- 创建数据库
CREATE DATABASE IF NOT EXISTS myDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE myDB;

-- 创建角色表
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- 创建权限表
CREATE TABLE IF NOT EXISTS permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    status TINYINT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role
        FOREIGN KEY (role_id) REFERENCES roles (id)
);

-- 创建资产表
CREATE TABLE IF NOT EXISTS assets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL,
    description TEXT,
    value DECIMAL(10, 2) NOT NULL,
    owner_id INT NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users (id),
    FOREIGN KEY (created_by) REFERENCES users (id)
);

-- 创建角色权限关联表
CREATE TABLE IF NOT EXISTS role_permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    FOREIGN KEY (role_id) REFERENCES roles (id),
    FOREIGN KEY (permission_id) REFERENCES permissions (id),
    UNIQUE KEY unique_role_permission (role_id, permission_id)
);

-- 角色：按名称唯一，不依赖固定 ID
INSERT INTO roles (name)
VALUES
    ('user'),
    ('admin'),
    ('superadmin')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 权限：所有前后端可见入口和后续接口操作都使用这一组键
INSERT INTO permissions (name)
VALUES
    ('dashboard:read'),

    ('asset:read'),
    ('asset:create'),
    ('asset:update'),
    ('asset:delete'),

    ('file:upload'),

    ('user:read'),
    ('user:create'),
    ('user:update'),
    ('user:delete'),

    ('ai:chat')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- user：只能访问首页、查看/新增自己的资产、上传文件
-- admin / superadmin：拥有当前已落地模块的全部权限
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
WHERE
    (
        r.name = 'user'
        AND p.name IN (
            'dashboard:read',
            'asset:read',
            'asset:create',
            'file:upload'
        )
    )
    OR
    (
        r.name IN ('admin', 'superadmin')
        AND p.name IN (
            'dashboard:read',

            'asset:read',
            'asset:create',
            'asset:update',
            'asset:delete',

            'file:upload',

            'user:read',
            'user:create',
            'user:update',
            'user:delete',

            'ai:chat'
        )
    );

-- 默认管理员：通过角色名获取 role_id，不依赖“admin 永远是 ID 2”
-- 注意：请把下面的密码哈希替换为你自己使用 bcryptjs 生成的有效值。
-- 此处密码 123456
INSERT INTO users (username, password, role_id, status)
SELECT
    'admin',
    '$2b$10$9ksS43P682XAnnwxWJKmO.jMbK.8nT5KX9U9KpHksY0lbGzLmF0wK',
    r.id,
    1
FROM roles r
WHERE r.name = 'admin'
ON DUPLICATE KEY UPDATE username = VALUES(username);