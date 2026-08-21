CREATE TABLE `sys_lang` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键',
  `lang_key` VARCHAR(100) NOT NULL COMMENT '文案key',
  `zh_cn` VARCHAR(500) NOT NULL COMMENT '中文文案',
  `en` VARCHAR(500) NOT NULL COMMENT '英文文案',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) COMMENT '多语言配置表';

-- 初始化
INSERT INTO sys_lang (lang_key, zh_cn, en) VALUES 
('login.title', '用户登录', 'User Login'),
('login.user','用户名','Username'),
('login.password','密码','Password'),
('common.login','登录','Login'),
('common.reset','重置','Reset'),
('register.title', '注册', 'Register'),
('register.user','用户名','Username'),
('register.password','密码','Password'),
('register.confirm','确认密码','Confirm Password'),
('common.register','注册','Register'),
('home.welcome', '欢迎回来，{name}', 'Welcome back, {name}'),
('home.dashboard','仪表盘','Dashboard'),
('alert.add', '添加成功', 'Add Success'),
('alert.edit', '编辑成功', 'Edit Success'),
('alert.delete', '删除成功', 'Delete Success'),
('common.add','新增','Add'),
('common.edit','编辑','Edit'),
('common.delete','删除','Delete'),
('system.title','系统管理','System Management'),
('system.user','用户管理','User Management'),
('system.asset','资产管理','Asset Management'),
('asset.list','资产列表','Asset List'),
('asset.category','资产分类','Asset Category'),
('user.list','用户列表','User List'),
('user.level','用户等级','User Level'),
('common.error', '错误', 'Error');

ALTER TABLE sys_lang 
ADD COLUMN `jp` VARCHAR(500) NOT NULL DEFAULT '' COMMENT '日语文案',
ADD COLUMN `ko` VARCHAR(500) NOT NULL DEFAULT '' COMMENT '韩语文案';

UPDATE sys_lang 
SET 
  -- 日语文案
  jp = CASE lang_key
    WHEN 'login.title' THEN 'ユーザーログイン'
    WHEN 'login.user' THEN 'ユーザー名'
    WHEN 'login.password' THEN 'パスワード'
    WHEN 'common.login' THEN 'ログイン'
    WHEN 'common.reset' THEN 'リセット'
    WHEN 'register.title' THEN '登録'
    WHEN 'register.user' THEN 'ユーザー名'
    WHEN 'register.password' THEN 'パスワード'
    WHEN 'register.confirm' THEN 'パスワードの確認'
    WHEN 'common.register' THEN '登録'
    WHEN 'home.welcome' THEN 'おかえりなさい、{name}'
    WHEN 'home.dashboard' THEN 'ダッシュボード'
    WHEN 'alert.add' THEN '追加成功'
    WHEN 'alert.edit' THEN '編集成功'
    WHEN 'alert.delete' THEN '削除成功'
    WHEN 'common.add' THEN '新規追加'
    WHEN 'common.edit' THEN '編集'
    WHEN 'common.delete' THEN '削除'
    WHEN 'system.title' THEN 'システム管理'
    WHEN 'system.user' THEN 'ユーザー管理'
    WHEN 'system.asset' THEN '資産管理'
    WHEN 'asset.list' THEN '資産リスト'
    WHEN 'asset.category' THEN '資産カテゴリ'
    WHEN 'user.list' THEN 'ユーザーリスト'
    WHEN 'user.level' THEN 'ユーザーレベル'
    WHEN 'common.error' THEN 'エラー'
    ELSE ''
  END,
  -- 韩语文案
  ko = CASE lang_key
    WHEN 'login.title' THEN '사용자 로그인'
    WHEN 'login.user' THEN '사용자 이름'
    WHEN 'login.password' THEN '비밀번호'
    WHEN 'common.login' THEN '로그인'
    WHEN 'common.reset' THEN '초기화'
    WHEN 'register.title' THEN '가입'
    WHEN 'register.user' THEN '사용자 이름'
    WHEN 'register.password' THEN '비밀번호'
    WHEN 'register.confirm' THEN '비밀번호 확인'
    WHEN 'common.register' THEN '가입'
    WHEN 'home.welcome' THEN '환영합니다, {name}'
    WHEN 'home.dashboard' THEN '대시보드'
    WHEN 'alert.add' THEN '추가 성공'
    WHEN 'alert.edit' THEN '수정 성공'
    WHEN 'alert.delete' THEN '삭제 성공'
    WHEN 'common.add' THEN '새로 추가'
    WHEN 'common.edit' THEN '수정'
    WHEN 'common.delete' THEN '삭제'
    WHEN 'system.title' THEN '시스템 관리'
    WHEN 'system.user' THEN '사용자 관리'
    WHEN 'system.asset' THEN '자산 관리'
    WHEN 'asset.list' THEN '자산 목록'
    WHEN 'asset.category' THEN '자산 카테고리'
    WHEN 'user.list' THEN '사용자 목록'
    WHEN 'user.level' THEN '사용자 레벨'
    WHEN 'common.error' THEN '오류'
    ELSE ''
  END;

  INSERT INTO sys_lang (lang_key, zh_cn, en, jp, ko) VALUES 
  ('alert.login', '登录成功', 'Login Success', 'ログイン成功', '로그인 성공');
