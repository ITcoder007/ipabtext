# ipabText-PDF 转换平台褐地架构文档

## 引言

本文档记录了 ipabText-PDF 转换平台的**当前实际状态**，包括技术债务、解决方案和真实世界的实现模式。它作为 AI 开发者在系统增强工作中的参考资料。

### 文档范围

基于现有 PRD v1.0（docs/prd.md），聚焦于当前已实现的前端管理平台和计划的后端架构增强区域。

### 变更日志

| 日期       | 版本 | 描述                     | 作者     |
| ---------- | ---- | ------------------------ | -------- |
| 2024-08-19 | 1.0  | 初始褐地架构分析         | Winston  |

## 快速参考 - 关键文件和入口点

### 理解系统的关键文件

- **主入口**: `src/main.js` - Vue 应用启动入口
- **配置文件**: `vite.config.js`, `package.json`
- **核心布局**: `src/layout/Layout.vue` - 主要布局组件
- **路由定义**: `src/router/index.js` - 所有页面路由配置
- **业务视图**: `src/views/` - 各个业务页面组件
- **项目启动**: `scripts/dev.sh` - 开发环境启动脚本
- **构建配置**: `scripts/build.sh` - 生产构建脚本

### PRD 中定义的影响区域

根据 PRD 需求，以下区域将需要重大增强：
- **后端架构**：完全缺失，需要从零构建
- **引擎集群管理**：当前仅有前端界面，需要实际的集群管理逻辑
- **转换服务**：核心的 PDF 转换功能尚未实现
- **API 集成**：前端界面已就绪，等待后端 API 实现

## 高级架构

### 技术摘要

**当前状态**：这是一个纯前端演示项目，展示了完整的管理界面但缺少后端实现。

### 实际技术栈（来自 package.json）

| 类别         | 技术               | 版本    | 备注                                    |
| ------------ | ------------------ | ------- | --------------------------------------- |
| 前端框架     | Vue.js             | 3.5.13  | 使用 Composition API 和 `<script setup>` |
| 路由管理     | Vue Router         | 4.2.5   | 使用 Hash 模式（createWebHashHistory）    |
| UI 组件库    | Element Plus       | 2.4.4   | 完整图标库已全局注册                     |
| 图标库       | @element-plus/icons-vue | 2.3.1   | 所有图标全局可用                         |
| HTTP 客户端  | Axios              | 1.6.2   | 已安装但尚未实际使用                     |
| 图表库       | ECharts            | 5.4.3   | 通过 vue-echarts 6.6.1 集成             |
| 构建工具     | Vite               | 6.2.4   | 开发和构建工具                           |
| 开发工具     | Vue DevTools       | 7.7.2   | 开发环境调试工具                         |

### 仓库结构现实检查

- **类型**: 单体前端项目（Monolithic Frontend）
- **包管理器**: npm（通过 package-lock.json）
- **模块系统**: ES 模块（"type": "module"）
- **注意事项**: 项目配置为纯 ES 模块，禁止 CommonJS 语法

## 源码树和模块组织

### 项目结构（实际）

```text
ipabtext/
├── src/
│   ├── App.vue                 # 根组件，仅包含路由视图
│   ├── main.js                 # 应用入口，Element Plus 全局注册
│   ├── layout/
│   │   └── Layout.vue          # 主布局：侧边栏 + 顶部导航 + 内容区
│   ├── router/
│   │   └── index.js            # 路由配置，包含所有页面路由
│   ├── views/                  # 页面组件（UI 就绪，等待后端集成）
│   │   ├── Dashboard.vue       # 仪表盘 - 统计和图表展示
│   │   ├── Applications.vue    # 应用管理列表页面
│   │   ├── ApplicationDetail.vue # 应用详情页面
│   │   ├── Clusters.vue        # 引擎集群管理页面
│   │   ├── Reports.vue         # 转换报表页面
│   │   └── Logs.vue           # 操作日志页面
│   ├── components/             # 可复用组件（当前为空）
│   └── assets/                 # 静态资源
├── scripts/
│   ├── dev.sh                  # 开发环境启动脚本（带日志）
│   └── build.sh                # 生产构建脚本
├── logs/                       # 开发日志输出目录
├── docs/                       # 项目文档
│   ├── prd.md                  # 产品需求文档 v1.0
│   └── [架构文档等]
├── public/                     # 静态资源
├── dist/                       # 构建输出目录
└── [配置文件]
```

### 关键模块及其用途

- **布局管理**: `src/layout/Layout.vue` - 单一布局组件，负责整体页面结构
- **路由系统**: `src/router/index.js` - 使用嵌套路由，所有页面在 Layout 内渲染
- **视图组件**: `src/views/*` - 各业务功能页面，目前仅为 UI 展示
- **应用入口**: `src/main.js` - 全局组件注册和应用初始化

## 数据模型和 API

### 数据模型

**当前状态**: 所有数据都是硬编码的模拟数据，主要在 `src/views/Dashboard.vue` 中。

**真实模型位置**:
- **用户数据**: Dashboard.vue:199-204（模拟统计数据）
- **转换记录**: Dashboard.vue:206-211（模拟转换历史）
- **排行榜数据**: Dashboard.vue:213-229（模拟 TOP5 数据）

### API 规范

**当前状态**: 尚无实际 API 实现
- **HTTP 客户端**: Axios 已安装但未使用
- **预期 API 格式**: 基于 PRD，应为 RESTful API with Token 认证
- **待实现端点**: 应用管理、集群管理、转换服务、统计数据等

## 技术债务和已知问题

### 关键技术债务

1. **缺少后端实现**: 整个后端架构尚未构建，这是最大的技术债务
2. **硬编码数据**: 所有业务数据都是模拟数据，无法进行真实操作
3. **未实现的核心功能**: 
   - PDF 转换引擎集成
   - 文件上传和处理
   - 用户认证和权限管理
   - 实际的集群监控
4. **缺少状态管理**: 没有 Vuex 或 Pinia，复杂状态管理困难

### 解决方案和注意事项

- **路由模式**: 使用 Hash 模式（`createWebHashHistory`），避免服务器路由配置
- **图标使用**: 所有 Element Plus 图标已全局注册，可直接使用
- **开发流程**: 必须使用 `scripts/dev.sh` 启动，不要直接使用 `npm run dev`
- **模块系统**: 严格 ES 模块，不支持 CommonJS require 语法

## 集成点和外部依赖

### 外部服务

**当前状态**: 无实际外部服务集成

**根据 PRD 计划的集成**:

| 服务类型     | 用途           | 集成类型    | 预期实现位置                |
| ------------ | -------------- | ----------- | --------------------------- |
| PDF 转换引擎 | 文档转换       | API 调用    | 后端服务（待实现）            |
| 文件存储     | 文件管理       | OSS/MinIO   | 后端服务（待实现）            |
| 缓存服务     | 性能优化       | Redis       | 后端服务（待实现）            |
| 消息队列     | 异步处理       | RabbitMQ    | 后端服务（待实现）            |

### 内部集成点

- **前端路由**: Hash 模式，所有路由在客户端处理
- **组件通信**: 父子组件通信，缺少全局状态管理
- **图表集成**: ECharts 通过 vue-echarts 包装器集成

## 开发和部署

### 本地开发设置

1. **必须步骤**（有效的实际步骤）：
   ```bash
   npm install                    # 安装依赖
   chmod +x scripts/dev.sh        # 确保脚本可执行
   ./scripts/dev.sh              # 启动开发服务器
   ```

2. **已知问题**：
   - 必须使用 `scripts/dev.sh` 而不是 `npm run dev`
   - 开发日志会输出到 `logs/dev.log`
   - 热重载功能正常工作

3. **环境要求**：
   - Node.js（通过 package.json 推断现代版本）
   - npm（不使用 yarn 或 pnpm）

### 构建和部署过程

- **构建命令**: `npm run build` 或 `./scripts/build.sh`
- **输出目录**: `dist/`
- **部署类型**: 静态文件部署（当前仅前端）
- **生产配置**: Vite 会自动处理路径配置

## 测试现状

### 当前测试覆盖率

- **单元测试**: 无
- **集成测试**: 无  
- **E2E 测试**: 无
- **手动测试**: 主要的 QA 方法

### 运行测试

当前无测试框架配置。根据项目需要，建议添加：
- Vitest（与 Vite 集成良好）
- Vue Test Utils（Vue 组件测试）
- Cypress 或 Playwright（E2E 测试）

## PRD 增强需求 - 影响分析

### 需要修改的文件

基于 PRD 要求，以下区域需要重大改动：

**后端架构（全新开发）**:
- 新建后端项目结构
- 实现 PDF 转换引擎集成
- 数据库设计和 ORM 配置
- API 路由和中间件

**前端 API 集成**:
- `src/views/Dashboard.vue` - 替换模拟数据为真实 API 调用
- `src/views/Applications.vue` - 实现应用管理 CRUD 操作
- `src/views/Clusters.vue` - 实现集群管理功能
- 新增 `src/api/` 目录 - API 调用封装
- 新增 `src/store/` 目录 - 状态管理（推荐 Pinia）

**文件上传和处理**:
- 新增 `src/components/FileUpload.vue` - 文件上传组件
- 集成文件拖拽和预览功能

### 需要新增的文件/模块

**前端新增**:
- `src/api/index.js` - API 基础配置
- `src/api/applications.js` - 应用管理 API
- `src/api/clusters.js` - 集群管理 API  
- `src/api/conversions.js` - 转换服务 API
- `src/store/index.js` - Pinia store 配置
- `src/utils/request.js` - Axios 请求拦截器

**后端架构（全新）**:
- 按照 PRD 要求的完整后端服务

### 集成考虑事项

- 需要与现有的 Element Plus 组件保持一致的 UI 风格
- 必须遵循现有的路由结构和命名约定
- API 响应格式需要符合前端组件的数据结构预期
- 错误处理机制需要与 Element Plus 的消息组件集成

## 附录 - 有用的命令和脚本

### 常用命令

```bash
npm install              # 安装依赖
./scripts/dev.sh         # 启动开发服务器
./scripts/build.sh       # 生产构建
npm run preview          # 预览构建结果
```

### 调试和故障排除

- **日志位置**: `logs/dev.log` - 开发服务器输出
- **调试模式**: Vue DevTools 已配置，可在浏览器中调试
- **常见问题**: 
  - 确保使用脚本启动而不是直接的 npm 命令
  - 检查 ES 模块语法，避免 CommonJS 语法
  - 确认 Element Plus 图标正确引用

---

**文档版本**: v1.0  
**创建日期**: 2024年08月19日  
**维护人员**: Winston（架构师代理）