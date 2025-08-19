# ipabText-PDF 转换平台全栈架构文档

## Introduction

本文档概述了 ipabText-PDF 转换平台的完整全栈架构，包括后端系统、前端实现及其集成。它作为 AI 驱动开发的唯一真相来源，确保整个技术栈的一致性。

这种统一方法结合了传统上分离的后端和前端架构文档，为现代全栈应用程序简化了开发过程，这些应用程序中的这些关注点日益交织在一起。

### 起始模板或现有项目

**当前状态**: 基于现有项目扩展

基于当前项目分析：
- **现有前端**: Vue 3 + Element Plus + Vite 技术栈已经实现
- **后端状态**: 完全缺失，需要从零构建
- **架构约束**: 前端已使用 Hash 路由模式，API 需要适配现有组件结构
- **可保留部分**: 现有的 Vue 3 前端架构和组件设计
- **必须新建**: 完整的后端服务架构

### 变更日志

| 日期       | 版本 | 描述                      | 作者     | 决策过程                                                    |
| ---------- | ---- | ------------------------- | -------- | ----------------------------------------------------------- |
| 2024-08-19 | 1.0  | 初始全栈架构设计          | Winston  | 基于现有 Vue 3 前端和 PRD 需求进行架构设计                  |
| 2024-08-19 | 1.1  | 确定技术栈为 JDK8+Spring Boot | Winston | 根据企业现有技术栈，选择 JDK 8、Spring Boot、MyBatis Plus、DDD 架构 |
| 2024-08-19 | 1.2  | 确定企业环境和平台         | Winston  | 基于公司自建容器集群、MySQL、RocketMQ 等中间件进行平台选择    |
| 2024-08-19 | 1.3  | 最终技术栈对齐            | Winston  | 集成 Hadas RBAC、公司父 POM、Apollo、Consul、Cat 等企业组件   |

## 高级架构

### 技术摘要

ipabText-PDF 转换平台采用经典企业级全栈架构，前端使用 Vue 3 + Element Plus 提供现代化管理界面，后端基于 Spring Boot + MyBatis Plus 构建领域驱动设计（DDD）架构。系统通过 RESTful API 集成多种 PDF 转换引擎（Chrome、iText、Flying-Saucer、OpenHtmlToPdf），使用 MySQL 8 作为主数据库，Maven 管理后端项目依赖和构建。整体架构支持传统容器化部署或云原生部署，通过 Spring Cloud Gateway 实现统一服务入口，Redis 缓存和消息队列确保高性能异步处理。该架构完全符合企业级 Java 技术栈标准，实现 PRD 中定义的多租户应用管理、引擎集群管理和实时监控等核心功能。

### 平台和基础设施选择

**平台**: 公司自建基础设施
**核心服务**: 自建容器集群, Spring Cloud Gateway, MySQL 8, RocketMQ, Redis, 自建文件存储
**部署主机和区域**: 公司内部多机房部署

**选择理由**:
1. **现有基础设施**: 充分利用公司已投资的容器集群和中间件
2. **成本效益**: 避免额外的云服务费用
3. **数据安全**: 敏感的 PDF 文档处理在内网环境更安全
4. **技术一致性**: 与公司现有技术栈完全匹配

### 仓库结构

**结构**: Spring Boot 单体应用（模块化）+ Vue 3 前端分离
**构建工具**: Maven 3.6+（后端）+ npm（前端）
**包组织策略**: DDD 分层架构，按限界上下文划分模块

### 高级架构图

```mermaid
graph TB
    User[用户] --> Nginx[Nginx 负载均衡]
    Nginx --> Frontend[Vue 3 前端应用]
    
    Frontend --> Gateway[Spring Cloud Gateway]
    Gateway --> Auth[认证服务<br/>Hadas RBAC]
    Gateway --> AppMgmt[应用管理服务<br/>Spring Boot + DDD]
    Gateway --> Convert[转换服务<br/>Spring Boot + DDD]
    Gateway --> Cluster[集群管理服务<br/>Spring Boot + DDD]
    
    Convert --> Engine1[Chrome 转换引擎]
    Convert --> Engine2[iText 转换引擎] 
    Convert --> Engine3[Flying-Saucer 引擎]
    Convert --> Engine4[OpenHtmlToPdf 引擎]
    
    Auth --> MySQL[(MySQL 8 数据库)]
    AppMgmt --> MySQL
    Cluster --> MySQL
    Convert --> MySQL
    
    Convert --> RocketMQ[RocketMQ 4.3.2<br/>消息队列]
    Convert --> Redis[Redis 缓存]
    Convert --> Storage[本地文件存储]
    
    RocketMQ --> Worker[异步处理 Worker<br/>Spring Boot]
    Worker --> Storage
    
    Monitor[Cat 监控 + Apollo 配置] --> Gateway
    Monitor --> Convert
    Monitor --> MySQL
    
    Consul[Consul 服务发现] --> Gateway
    Consul --> AppMgmt
    Consul --> Convert
    Consul --> Cluster
```

### 架构模式

- **领域驱动设计（DDD）**: 按业务领域划分限界上下文 - _理由:_ 符合企业级复杂业务建模需求，提高代码可维护性
- **分层架构**: 表现层、应用层、领域层、基础设施层 - _理由:_ Spring Boot 最佳实践，便于团队理解和维护
- **组件化 UI**: 基于 Vue 3 Composition API 的可复用组件 - _理由:_ 现有前端架构已采用，保持一致性
- **Repository + Service 模式**: MyBatis Plus + 领域服务 - _理由:_ 符合 DDD 架构要求，抽象数据访问层
- **API Gateway 模式**: Spring Cloud Gateway 统一入口 - _理由:_ 集中认证、限流、路由和监控
- **CQRS 模式**: 命令查询职责分离 - _理由:_ 转换操作（命令）和统计查询有不同性能要求
- **事件驱动架构**: Spring Event + RocketMQ 异步处理 - _理由:_ PDF 转换是长时间运行任务，需要异步解耦

## 技术栈

这是整个项目的权威技术选择表，所有开发必须使用这些确切的版本。

### 技术栈表

| 类别             | 技术                    | 版本      | 用途                   | 选择理由                                      |
|------------------|-------------------------|-----------|------------------------|-----------------------------------------------|
| 前端语言         | TypeScript              | 4.9.x     | 类型安全的 JavaScript   | 提供类型安全，减少运行时错误                    |
| 前端框架         | Vue 3                   | 3.5.13    | 响应式用户界面框架      | 现有架构，Composition API 提供更好的代码组织   |
| UI 组件库        | Element Plus            | 2.4.4     | 企业级 UI 组件         | 现有选择，组件丰富，适合企业级应用             |
| 状态管理         | Pinia                   | 2.1.x     | Vue 3 状态管理         | Vue 3 官方推荐，比 Vuex 更轻量简洁             |
| 后端语言         | Java                    | JDK 8     | 企业级后端开发语言      | 公司标准，生态成熟，团队熟悉                   |
| 后端框架         | Spring Boot             | 2.7.x     | Java 微服务框架        | 企业级标准，自动配置，快速开发                 |
| API 风格         | RESTful API             | -         | HTTP API 设计风格      | 前端已适配，标准化程度高，易于理解             |
| 数据库           | MySQL                   | 8.0.x     | 关系型数据库           | 公司现有基础设施，性能稳定，JSON 支持          |
| 缓存             | Redis                   | 6.2.x     | 内存数据库和缓存       | 公司现有基础设施，高性能，支持多种数据结构     |
| 文件存储         | 本地文件系统/NFS        | -         | PDF 文件存储           | 公司内部存储方案，数据安全可控                 |
| 认证             | Hadas RBAC 平台         | 内部版本  | 企业级权限管理平台      | 公司统一认证平台，角色权限完整，SSO 支持       |
| 前端测试         | Vitest + Vue Test Utils | 1.0.x     | Vue 组件测试           | Vite 原生支持，比 Jest 更快，Vue 官方推荐      |
| 后端测试         | JUnit 5 + Mockito      | 5.9.x     | Java 单元测试          | Java 测试标准，Mock 能力强，Spring Boot 集成   |
| E2E 测试         | Cypress                 | 12.x      | 端到端测试             | 前端友好，调试能力强，社区活跃                 |
| 构建工具         | Maven + 公司父 POM      | 3.6.x     | Java 项目构建          | 公司标准，继承公共配置和依赖管理               |
| 打包工具         | Vite                    | 6.2.4     | 前端构建和打包         | 现有选择，构建速度快，开发体验好               |
| 基础设施代码     | Kubernetes YAML         | -         | 容器编排部署配置       | 适配公司 K8s 集群，标准化部署                  |
| CI/CD            | 公司内部 CI/CD          | -         | 持续集成部署           | 与公司现有流程集成                             |
| 监控             | Spring Boot Actuator + Cat | 2.7.x | 应用监控和埋点上报     | Spring Boot 内置监控 + 公司统一埋点平台        |
| 日志             | Logback + SLF4J         | 1.2.x     | 结构化日志记录         | Spring Boot 默认，配置灵活，性能良好           |
| CSS 框架         | Element Plus 内置       | 2.4.4     | 样式框架               | 与 UI 组件库集成，保持设计一致性               |
| ORM 框架         | MyBatis Plus            | 3.5.x     | 对象关系映射           | 在 MyBatis 基础上增强，提供便捷的 CRUD 操作    |
| 消息队列         | RocketMQ                | 4.3.2     | 异步消息处理           | 公司现有版本，高性能，支持事务消息             |
| 配置中心         | Apollo                  | 公司版本  | 分布式配置管理         | 公司父 POM 内置，统一配置管理                  |
| 服务发现         | Consul                  | 公司版本  | 服务注册与发现         | 公司父 POM 内置，服务治理标准组件              |
| 埋点上报         | Cat                     | 公司版本  | 应用性能监控           | 公司父 POM 内置，统一监控和链路追踪            |

---

**下一步待确认的架构部分:**
- 数据模型设计
- API 规范定义
- 组件架构设计
- 数据库 Schema 设计
- 前端架构详细设计
- 后端架构详细设计
- 项目结构定义
- 开发工作流程
- 部署架构
- 安全和性能要求
- 测试策略
- 编码标准
- 错误处理策略
- 监控和可观测性

---

**文档版本**: v1.3  
**创建日期**: 2024年08月19日  
**最后更新**: 2024年08月19日  
**维护人员**: Winston（架构师代理）