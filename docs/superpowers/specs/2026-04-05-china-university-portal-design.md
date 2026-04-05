# 中国大学信息门户 - 设计文档

**版本**: 1.0
**日期**: 2026-04-05
**状态**: 已批准

---

## 1. 项目概述

**项目名称**: 中国大学信息门户
**项目类型**: Web应用（综合大学信息门户）
**核心功能**: 大学信息展示 + 用户论坛讨论
**目标用户**: 高中生/大学生/家长/教育从业者

---

## 2. 技术栈

| 类别 | 技术选择 |
|------|----------|
| 前端框架 | Next.js 14+ (App Router) |
| 后端框架 | Next.js API Routes |
| 数据库 | SQLite + better-sqlite3 |
| 认证 | NextAuth.js (邮箱密码) |
| 样式 | TailwindCSS |
| 富文本编辑 | React-Quill |
| 图片存储 | 本地文件系统 |
| 部署 | Vercel |

---

## 3. 功能范围

### 第一期 (MVP)

- [x] 用户注册（邮箱 + 密码 + 昵称）
- [x] 用户登录/登出
- [x] 大学列表展示（20所重点院校）
- [x] 大学详情页
- [x] 帖子列表/详情
- [x] 创建帖子（富文本 + 图片）
- [x] 评论功能

### 后续迭代

- [ ] 手机号 + 验证码登录
- [ ] 微信OAuth登录
- [ ] 大学数据扩展（更多院校）
- [ ] 用户个人主页
- [ ] 帖子收藏/点赞

---

## 4. 数据库设计

### Schema

```sql
-- 用户表
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT NOT NULL,
  avatar TEXT,
  role TEXT DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 大学表
CREATE TABLE universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  province TEXT,
  city TEXT,
  type TEXT,
  level TEXT,
  logo TEXT,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 帖子表
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  university_id TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (university_id) REFERENCES universities(id)
);

-- 评论表
CREATE TABLE comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 5. API 设计

| 方法 | 路由 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| POST | `/api/auth/logout` | 退出登录 |
| GET | `/api/auth/session` | 获取当前会话 |
| GET | `/api/universities` | 获取大学列表 |
| GET | `/api/universities/[id]` | 获取大学详情 |
| GET | `/api/posts` | 获取帖子列表 |
| POST | `/api/posts` | 创建帖子 |
| GET | `/api/posts/[id]` | 获取帖子详情 |
| POST | `/api/posts/[id]/comments` | 添加评论 |
| POST | `/api/upload` | 上传图片 |

---

## 6. 页面结构

```
/                        # 首页 - Banner + 推荐大学 + 最新帖子
/universities            # 大学列表 - 筛选 + 网格卡片
/universities/[id]      # 大学详情 - 基础信息 + 相关帖子
/forum                   # 论坛列表 - 分类Tab + 帖子列表
/forum/[id]              # 帖子详情 - 内容 + 评论
/login                   # 登录页
/register                # 注册页
```

---

## 7. UI 设计

**风格**: 简约杂志风
- 大图配文字，留白多，高端感
- 蓝白色系为主（学术感）
- 卡片式布局
- 响应式设计（支持移动端）

**字体**: 系统默认 + 中文优化

---

## 8. 预置数据

第一期预置20所重点大学：

1. 北京大学
2. 清华大学
3. 复旦大学
4. 上海交通大学
5. 浙江大学
6. 南京大学
7. 中国科学技术大学
8. 哈尔滨工业大学
9. 西安交通大学
10. 北京航空航天大学
11. 同济大学
12. 北京师范大学
13. 武汉大学
14. 华中科技大学
15. 中山大学
16. 四川大学
17. 东南大学
18. 人民大学
19. 南开大学
20. 天津大学

---

## 9. 项目结构

```
wang/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (forum)/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── (university)/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── posts/
│   │   │   ├── universities/
│   │   │   └── upload/route.ts
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── UniversityCard.tsx
│   │   ├── PostCard.tsx
│   │   └── RichTextEditor.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   └── auth.ts
│   └── types/
│       └── index.ts
├── public/
│   └── uploads/
├── docs/
│   └── superpowers/
│       └── specs/
├── package.json
├── tailwind.config.ts
└── next.config.js
```

---

## 10. 设计决策

1. **SQLite vs PostgreSQL**: 选择SQLite简化部署，Vercel Hobby版支持
2. **本地图片存储**: 避免第三方依赖，图片存`public/uploads/`
3. **NextAuth.js**: 开源认证方案，支持扩展其他Provider
4. **React-Quill**: 轻量级富文本，足够论坛场景
5. **预置20所大学**: MVP聚焦功能完整性，数据可后续扩展
