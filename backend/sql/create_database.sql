-- 创建数据库
CREATE DATABASE IF NOT EXISTS myDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE myDB;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL DEFAULT 1,
    status TINYINT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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

-- 创建权限表
CREATE TABLE IF NOT EXISTS permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- 创建角色表
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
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

-- 插入默认角色
INSERT INTO
    roles (name)
VALUES ('user'),
    ('admin'),('superadmin')
ON DUPLICATE KEY UPDATE
    name = name;

-- 插入默认权限
INSERT INTO
    permissions (name)
VALUES ('view_assets'),
    ('add_assets'),
    ('edit_assets'),
    ('delete_assets'),
    ('manage_users')
ON DUPLICATE KEY UPDATE
    name = name;

-- 为用户角色分配权限
INSERT INTO
    role_permissions (role_id, permission_id)
VALUES (1,1),(1,2),(2,1),(2,2),(2,3),(2,4),(2,5),(2,6),(2,8),(3,1),(3,2),(3,3),(3,4),(3,5),(3,6),(3,7),(3,8),(3,9),(3,10),(3,11)
ON DUPLICATE KEY UPDATE
    role_id = role_id;

-- 插入默认管理员用户（密码：admin123）
INSERT INTO
    users (
        username,
        password,
        role_id,
        status
    )
VALUES (
        'admin',
        '$2b$10$Q7h0q2e0Q7h0q2e0Q7h0qO7h0q2e0Q7h0q2e0Q7h0q2e0Q7h0q2e0',
        2,
        1
    )
ON DUPLICATE KEY UPDATE
    username = username;