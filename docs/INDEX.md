# 文档索引

## 📁 文档结构

```
docs/                          # 项目根文档
├── README.md                  # 文档导航
├── INDEX.md                   # 本文件
└── MIGRATE_TO_SUPABASE.md    # 数据库迁移完整指南

apps/web/
├── docs/                      # Web 应用文档
│   ├── README.md             # Web 文档导航
│   └── MIGRATION_STATUS.md   # 迁移状态跟踪
└── supabase/                  # Supabase 配置
    ├── RPC_SETUP_GUIDE.md    # RPC 函数设置指南
    └── rpc_functions.sql     # RPC 函数 SQL 文件
```

## 📖 主要文档

### 数据库迁移
- **[迁移指南](./MIGRATE_TO_SUPABASE.md)** - 从 Neon 迁移到 Supabase 的完整步骤
- **[迁移状态](../apps/web/docs/MIGRATION_STATUS.md)** - 当前迁移进度和待办事项

### Supabase 配置
- **[RPC 设置指南](../apps/web/supabase/RPC_SETUP_GUIDE.md)** - 如何在 Supabase 中设置 RPC 函数

## 🔍 按主题查找

- **数据库迁移** → `docs/MIGRATE_TO_SUPABASE.md`
- **迁移进度** → `apps/web/docs/MIGRATION_STATUS.md`
- **Supabase RPC** → `apps/web/supabase/RPC_SETUP_GUIDE.md`
