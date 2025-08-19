# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个基于 Vue 3 + Vite + Element Plus 的 PDF 转换平台前端项目，名为 ipabText-PDF 转换平台。项目提供了多种 PDF 处理功能，包括 HTML 转 PDF、PDF 文字添加、PDF 图片添加等功能的演示界面。

## 开发命令

### 依赖安装
```bash
npm install
```

### 开发环境启动
```bash
npm run dev
```

### 生产构建
```bash
npm run build
```

### 预览构建结果
```bash
npm run preview
```

## 技术栈和架构

### 核心技术栈
- **Vue 3.5.13** - 使用 Composition API 和 `<script setup>` 语法
- **Vue Router 4.2.5** - 使用 hash 模式路由 (`createWebHashHistory`)
- **Element Plus 2.4.4** - UI 组件库，包含完整的图标库
- **Vite 6.2.4** - 构建工具，支持热更新和快速构建
- **ECharts 5.4.3** - 图表库，通过 vue-echarts 集成

### 项目结构
```
src/
├── App.vue           # 根组件，仅包含 router-view
├── main.js           # 应用入口，注册 Element Plus 和图标
├── layout/
│   └── Layout.vue    # 主布局组件（侧边栏 + 顶部导航 + 内容区）
├── router/
│   └── index.js      # 路由配置，包含所有页面路由
├── views/            # 页面组件
│   ├── Dashboard.vue      # 仪表盘（统计和图表）
│   ├── Applications.vue   # 应用管理
│   ├── ApplicationDetail.vue # 应用详情
│   ├── Clusters.vue       # 引擎集群管理
│   ├── Reports.vue        # 转换报表
│   └── Logs.vue          # 操作日志
└── components/       # 可复用组件（目前为空）
```

### 路由架构
- 使用嵌套路由，所有页面都在 Layout 组件内渲染
- 路由配置包含 meta 信息（title, icon, hidden）用于导航菜单生成
- 支持动态路由（如 `/applications/:appId`）

### 样式和 UI
- 使用 Element Plus 提供的完整 UI 组件
- 侧边栏采用深色主题 (#304156)
- 主内容区使用浅灰背景 (#f0f2f5)
- 全局重置了 margin、padding 和 box-sizing

## 开发规范

### Vue 组件开发
- 统一使用 `<script setup>` 语法
- 导入的 Element Plus 图标可直接在模板中使用
- 路由跳转使用 `router` 属性或编程式导航

### 别名配置
- `@` 别名指向 `src` 目录，在 vite.config.js 中配置

### 构建配置
- 开发环境使用相对路径 (`/`)
- 生产环境自动检测路径配置
- 支持 Vue DevTools 调试

## 业务功能模块

根据 `评估原型.txt` 文件，该平台主要支持三种 PDF 处理场景：

1. **HTML 转 PDF** - 支持多种转换引擎（Fly-Souser、OpenHtmlToPdf、Chrome、iText）
2. **PDF 指定位置增加文字** - 支持多种 PDF 处理库（PdfBox、OpenPdf、iText）
3. **PDF 指定位置增加图片** - 支持多种 PDF 处理库（PdfBox、OpenPdf、iText）

## 注意事项

- 项目使用 ES 模块 (`"type": "module"`)，避免使用 CommonJS 语法
- Element Plus 已全局注册，可直接使用所有组件
- 所有 Element Plus 图标已全局注册，可通过 `<el-icon>` 组件使用
- 当前项目没有单元测试配置，如需添加需要配置测试框架