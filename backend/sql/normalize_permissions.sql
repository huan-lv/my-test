START TRANSACTION;

-- 确保三个角色存在
INSERT INTO roles (name)
VALUES
    ('user'),
    ('admin'),
    ('superadmin')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 新增标准权限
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

-- 移除旧权限与角色的关联；不删除 permissions 表里的旧记录，便于回滚排查
DELETE rp
FROM role_permissions rp
JOIN permissions p ON p.id = rp.permission_id
WHERE p.name IN (
    'view_assets',
    'add_assets',
    'edit_assets',
    'delete_assets',
    'manage_users'
);

-- 写入新的角色权限矩阵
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

COMMIT;