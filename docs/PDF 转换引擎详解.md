# PDF 转换引擎详解

## 概述

本文档详细介绍 ipabText-PDF 转换平台支持的各种 PDF 转换引擎，包括它们的核心能力、技术特点、适用场景和最佳实践。正确选择引擎对于确保转换质量和性能至关重要。

## 引擎对比概览

| 引擎 | 技术栈 | JS支持 | CSS支持 | 性能 | 资源占用 | 许可证 |
|------|--------|--------|---------|------|----------|--------|
| Flying-Saucer | Java | ❌ | CSS 2.1 | ⭐⭐⭐⭐⭐ | 低 | LGPL |
| OpenHtmlToPdf | Java | ❌ | CSS 3 部分 | ⭐⭐⭐⭐ | 中 | LGPL |
| Chrome | Node.js/Puppeteer | ✅ | CSS 3 完整 | ⭐⭐⭐ | 高 | Apache 2.0 |
| iText | Java/.NET | ❌ | 有限 | ⭐⭐⭐⭐ | 中 | AGPL/商业 |

## 详细引擎分析

### 1. Flying-Saucer 引擎

#### 技术架构
```
HTML/XHTML → XML解析器 → CSS解析器 → 布局引擎 → PDF渲染器
```

#### 核心特点
- **轻量级实现**：纯 Java 实现，无需外部依赖
- **严格的 XHTML**：要求输入必须是格式良好的 XHTML
- **CSS 2.1 标准**：完整支持 CSS 2.1 规范
- **内存效率高**：适合大批量处理

#### 技术限制
```java
// 不支持的特性示例
// ❌ JavaScript
<script>document.write("Hello");</script>  

// ❌ CSS3 特性
.box {
    border-radius: 10px;     // 不支持
    box-shadow: 0 0 10px;    // 不支持
    transform: rotate(45deg); // 不支持
}

// ✅ 支持的特性
.table {
    border-collapse: collapse;
    page-break-inside: avoid;  // 分页控制
}
```

#### 最佳实践
1. **HTML 预处理**：使用 JSoup 或类似工具清理 HTML
2. **字体嵌入**：预先配置中文字体路径
3. **批量处理**：利用其低内存占用进行批量转换

#### 适用场景
- ✅ 财务报表（表格为主）
- ✅ 发票单据（固定格式）
- ✅ 批量文档生成（高性能需求）
- ❌ 动态图表报告
- ❌ 现代网页设计

#### 性能参数
- 单页转换：< 100ms
- 内存占用：~50MB
- 并发能力：可支持 100+ 并发

---

### 2. OpenHtmlToPdf 引擎

#### 技术架构
```
HTML5 → JSoup解析 → CSS3解析器 → PDFBox渲染 → PDF输出
```

#### 核心特点
- **现代化分支**：基于 Flying-Saucer 改进
- **CSS3 部分支持**：支持常用 CSS3 特性
- **更好的字体处理**：完整 Unicode 支持
- **SVG 支持**：可嵌入 SVG 图形

#### 支持的 CSS3 特性
```css
/* ✅ 支持的 CSS3 */
.modern {
    border-radius: 8px;
    background: linear-gradient(to right, #fff, #eee);
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    opacity: 0.9;
}

/* ✅ Flexbox 部分支持 */
.flex-container {
    display: flex;
    justify-content: space-between;
}

/* ❌ 不支持 */
.unsupported {
    animation: slide 2s;
    transform: scale(1.2);
}
```

#### 中文处理配置
```java
// 字体配置示例
PdfRendererBuilder builder = new PdfRendererBuilder();
builder.useFont(new File("/fonts/simsun.ttc"), "SimSun");
builder.withW3cDocument(document, baseUrl);
builder.toStream(outputStream);
builder.run();
```

#### 最佳实践
1. **字体预加载**：启动时加载所有需要的字体
2. **CSS 优化**：避免使用不支持的 CSS3 特性
3. **图片处理**：使用 Base64 嵌入小图片

#### 适用场景
- ✅ 产品目录（丰富样式）
- ✅ 营销材料（视觉效果）
- ✅ 多语言文档（Unicode 支持）
- ✅ 电子书生成
- ⚠️ 部分动态内容
- ❌ JavaScript 交互

#### 性能参数
- 单页转换：< 200ms
- 内存占用：~100MB
- 并发能力：可支持 50+ 并发

---

### 3. Chrome 引擎（Puppeteer/Headless Chrome）

#### 技术架构
```
HTML → Chrome DevTools Protocol → Headless Chrome → PDF API → PDF输出
```

#### 核心特点
- **真实浏览器**：使用完整的 Chromium 引擎
- **100% 兼容性**：与浏览器显示完全一致
- **JavaScript 执行**：支持所有 JS 框架和库
- **动态内容渲染**：可等待异步内容加载

#### JavaScript 渲染示例
```javascript
// Puppeteer 配置
const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
});

const page = await browser.newPage();
await page.goto('http://example.com', {
    waitUntil: 'networkidle0'  // 等待网络空闲
});

// 等待动态内容
await page.waitForSelector('.chart-container');

// 执行 JavaScript
await page.evaluate(() => {
    // 可以操作 DOM
    document.querySelectorAll('.no-print').forEach(el => el.remove());
});

// 生成 PDF
await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '1cm', bottom: '1cm' }
});
```

#### 高级功能
```javascript
// 1. 自定义页眉页脚
await page.pdf({
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size: 10px;">页眉</div>',
    footerTemplate: '<div style="font-size: 10px;">第 <span class="pageNumber"></span> 页</div>'
});

// 2. 截图式 PDF
await page.pdf({
    fullPage: true,
    preferCSSPageSize: true
});

// 3. 等待特定事件
await page.evaluateHandle(() => {
    return new Promise(resolve => {
        // 等待图表渲染完成
        window.addEventListener('chartsRendered', resolve);
    });
});
```

#### 最佳实践
1. **资源池管理**：复用浏览器实例
2. **超时设置**：设置合理的超时时间
3. **内存监控**：定期重启浏览器实例
4. **并发控制**：限制同时运行的实例数

#### 适用场景
- ✅ 数据可视化报告（ECharts、D3.js）
- ✅ SPA 应用快照（React、Vue）
- ✅ 动态仪表板
- ✅ 网页完美还原
- ⚠️ 高并发场景（资源消耗大）
- ⚠️ 大批量处理

#### 性能参数
- 单页转换：1-3 秒
- 内存占用：~200-500MB/实例
- 并发能力：建议 < 10 并发

---

### 4. iText 引擎

#### 技术架构
```
HTML → XML Worker/pdfHTML → iText Core → PDF 文档对象 → PDF 输出
```

#### 核心特点
- **企业级功能**：完整的 PDF 规范支持
- **程序化创建**：更适合程序化生成而非 HTML 转换
- **高级 PDF 特性**：表单、签名、加密、水印
- **合规性支持**：PDF/A、PDF/UA 标准

#### 程序化 PDF 生成
```java
// iText 7 示例
PdfDocument pdf = new PdfDocument(new PdfWriter(dest));
Document document = new Document(pdf);

// 添加中文字体
PdfFont font = PdfFontFactory.createFont("STSong-Light", "UniGB-UCS2-H");
document.setFont(font);

// 创建表格
Table table = new Table(3);
table.addCell("姓名");
table.addCell("部门");
table.addCell("职位");

// 添加数字签名
PdfReader reader = new PdfReader(src);
PdfSigner signer = new PdfSigner(reader, dest, new StampingProperties());
signer.signDetached(appearance, signature, chain, null, null, null, 0, subfilter);

// 添加水印
PdfCanvas canvas = new PdfCanvas(pdf.getPage(1));
canvas.saveState();
canvas.setExtGState(new PdfExtGState().setFillOpacity(0.3f));
canvas.beginText();
canvas.showText("机密文件");
canvas.endText();
canvas.restoreState();
```

#### HTML 转换（pdfHTML 插件）
```java
// 使用 pdfHTML 插件
ConverterProperties properties = new ConverterProperties();
properties.setFontProvider(fontProvider);
properties.setBaseUri(baseUri);

HtmlConverter.convertToPdf(html, outputStream, properties);
```

#### 高级功能
1. **PDF 表单**
```java
PdfAcroForm form = PdfAcroForm.getAcroForm(pdf, true);
PdfTextFormField nameField = PdfTextFormField.createText(pdf, 
    new Rectangle(100, 700, 200, 30), "name", "");
form.addField(nameField);
```

2. **加密与权限**
```java
WriterProperties props = new WriterProperties()
    .setStandardEncryption(userPassword, ownerPassword,
        EncryptionConstants.ALLOW_PRINTING,
        EncryptionConstants.ENCRYPTION_AES_128);
```

3. **PDF/A 合规**
```java
PdfOutputIntent intent = new PdfOutputIntent("Custom", "", 
    "http://www.color.org", "sRGB IEC61966-2.1", 
    new FileInputStream(INTENT));
PdfADocument pdfDoc = new PdfADocument(writer, 
    PdfAConformanceLevel.PDF_A_1B, intent);
```

#### 最佳实践
1. **模板使用**：使用 PDF 模板填充数据
2. **批量优化**：复用文档对象
3. **内存管理**：及时关闭资源
4. **许可管理**：注意商业许可要求

#### 适用场景
- ✅ 法律文件（数字签名）
- ✅ 政府公文（加密、权限）
- ✅ 交互表单
- ✅ 发票生成（精确布局）
- ⚠️ HTML 转换（功能有限）
- ❌ 复杂网页还原

#### 性能参数
- 单页生成：< 50ms（程序化）
- HTML 转换：< 500ms
- 内存占用：~100MB
- 并发能力：可支持 100+ 并发

---

## 引擎选择决策树

```
开始
│
├─ 需要执行 JavaScript？
│  ├─ 是 → Chrome 引擎
│  └─ 否 ↓
│
├─ 需要 PDF 高级特性（签名/加密/表单）？
│  ├─ 是 → iText 引擎
│  └─ 否 ↓
│
├─ 需要 CSS3 特性？
│  ├─ 是 → OpenHtmlToPdf 引擎
│  └─ 否 ↓
│
├─ 需要高性能批量处理？
│  ├─ 是 → Flying-Saucer 引擎
│  └─ 否 → OpenHtmlToPdf 引擎（默认选择）
```

## 性能优化建议

### 1. Flying-Saucer 优化
- 使用对象池复用转换器实例
- 预编译和缓存 CSS 样式表
- 批量处理时使用流式处理

### 2. OpenHtmlToPdf 优化
- 字体文件缓存到内存
- 图片资源使用 CDN 或 Base64
- 避免复杂的 CSS 选择器

### 3. Chrome 优化
- 浏览器实例池（最多 5-10 个）
- 设置合理的超时时间（最长 30 秒）
- 定期重启浏览器实例（每 100 次转换）
- 使用 --no-sandbox 参数（容器环境）

### 4. iText 优化
- 复用 PdfDocument 对象
- 使用 DirectContent 直接绘制
- 批量处理时关闭自动刷新

## 故障排查指南

### 常见问题及解决方案

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 中文乱码 | 字体未配置 | 配置系统字体路径 |
| 转换超时 | JS 执行时间过长 | 增加超时时间或优化 JS |
| 内存溢出 | 并发过高 | 限制并发数，增加内存 |
| 样式丢失 | CSS3 不支持 | 降级到 CSS2 或换引擎 |
| 图片不显示 | 路径问题 | 使用绝对路径或 Base64 |

## 模板管理系统

### 模板的作用

模板管理是 PDF 转换平台的核心功能之一，用于管理和维护可重用的文档模板。

### 模板类型

#### 1. 静态模板
```html
<!-- 发票模板 -->
<!DOCTYPE html>
<html>
<head>
    <style>
        .invoice { padding: 20px; }
        .header { text-align: center; }
        .table { width: 100%; }
    </style>
</head>
<body>
    <div class="invoice">
        <h1 class="header">销售发票</h1>
        <table class="table">
            <tr><td>客户：</td><td>${customer}</td></tr>
            <tr><td>金额：</td><td>${amount}</td></tr>
            <tr><td>日期：</td><td>${date}</td></tr>
        </table>
    </div>
</body>
</html>
```

#### 2. 动态模板（Thymeleaf）
```html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<body>
    <div th:each="item : ${items}">
        <p th:text="${item.name}"></p>
        <p th:text="${item.price}"></p>
    </div>
</body>
</html>
```

#### 3. 动态模板（Freemarker）
```html
<!DOCTYPE html>
<html>
<body>
    <#list users as user>
        <div class="user-card">
            <h3>${user.name}</h3>
            <p>${user.email}</p>
        </div>
    </#list>
</body>
</html>
```

### 模板管理功能

#### 1. 版本控制
- 模板版本历史记录
- 版本对比和回滚
- 版本发布流程

#### 2. 在线编辑器
- 语法高亮
- 实时预览
- 变量提示
- 错误检查

#### 3. 模板市场
- 公共模板库
- 模板分享
- 模板评分
- 使用统计

### 模板使用流程

```
1. 创建模板 → 2. 上传/编辑 → 3. 测试预览 → 4. 发布上架 → 5. API 调用
                                                              ↓
8. 生成 PDF ← 7. 引擎转换 ← 6. 数据填充
```

### 最佳实践

1. **模板规范化**
   - 统一的命名规范
   - 清晰的文档说明
   - 完整的测试数据

2. **性能优化**
   - 模板预编译缓存
   - 减少模板复杂度
   - 优化图片资源

3. **安全考虑**
   - 输入数据验证
   - XSS 防护
   - 模板沙箱隔离

## 引擎部署方式详解

### 部署类型对比

| 引擎 | 类型 | 部署方式 | 资源占用 | 扩展性 | 运维难度 |
|------|------|----------|----------|--------|----------|
| Flying-Saucer | SDK | JAR 依赖 | 低（50MB） | 垂直扩展 | 简单 |
| OpenHtmlToPdf | SDK | JAR 依赖 | 中（100MB） | 垂直扩展 | 简单 |
| iText | SDK | JAR 依赖 | 中（100MB） | 垂直扩展 | 简单 |
| Chrome/Puppeteer | 独立服务 | Node.js + Chrome | 高（500MB/实例） | 水平扩展 | 复杂 |

### SDK 类型引擎（嵌入式集成）

#### Flying-Saucer、OpenHtmlToPdf、iText
这三个引擎都是 **纯 SDK 形式**，可以直接作为依赖库集成到 Java 应用中。

**集成方式：**
```xml
<!-- Maven 依赖示例 -->
<dependencies>
    <!-- Flying-Saucer -->
    <dependency>
        <groupId>org.xhtmlrenderer</groupId>
        <artifactId>flying-saucer-pdf</artifactId>
        <version>9.1.22</version>
    </dependency>
    
    <!-- OpenHtmlToPdf -->
    <dependency>
        <groupId>com.openhtmltopdf</groupId>
        <artifactId>openhtmltopdf-core</artifactId>
        <version>1.0.10</version>
    </dependency>
    
    <!-- iText（注意许可证） -->
    <dependency>
        <groupId>com.itextpdf</groupId>
        <artifactId>itext7-core</artifactId>
        <version>7.2.5</version>
    </dependency>
</dependencies>
```

**优点：**
- ✅ 部署简单，无需额外服务
- ✅ 调用延迟低，无网络开销
- ✅ 易于调试和维护
- ✅ 资源共享，成本低

**缺点：**
- ❌ 占用主应用资源
- ❌ 可能影响主应用稳定性
- ❌ 扩展需要重启应用
- ❌ 难以独立优化

### 独立服务类型引擎

#### Chrome/Puppeteer
需要 **单独部署为独立服务**，通过 HTTP API 调用。

**部署架构：**
```
┌──────────────┐      HTTP/RPC      ┌─────────────────┐
│   主应用     │ ──────────────────> │  Chrome Service │
│  (Java/.NET) │                     │  (Node.js)      │
└──────────────┘                     └─────────────────┘
                                             │
                                             ▼
                                     ┌───────────────┐
                                     │ Headless      │
                                     │ Chrome        │
                                     └───────────────┘
```

**服务端实现示例：**
```javascript
// chrome-service/server.js
const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
let browser;

// 启动时创建浏览器实例池
async function initBrowser() {
    browser = await puppeteer.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage'
        ]
    });
}

app.post('/convert', async (req, res) => {
    const page = await browser.newPage();
    try {
        await page.setContent(req.body.html);
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true
        });
        res.type('application/pdf').send(pdf);
    } finally {
        await page.close();
    }
});

initBrowser().then(() => {
    app.listen(3000);
});
```

**Docker 部署：**
```dockerfile
FROM node:18-slim

# 安装 Chrome 依赖
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-ipafont-gothic \
    fonts-wqy-zenhei \
    --no-install-recommends

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

EXPOSE 3000
CMD ["node", "server.js"]
```

**优点：**
- ✅ 资源隔离，不影响主应用
- ✅ 可独立扩展和优化
- ✅ 支持水平扩展
- ✅ 故障隔离

**缺点：**
- ❌ 需要额外运维
- ❌ 网络延迟
- ❌ 部署复杂
- ❌ 资源消耗大

## 推荐部署方案

### 方案一：小型项目（< 1000 次/天）
**全 SDK 方案**
```
应用服务器
├── 主应用
├── Flying-Saucer SDK
├── OpenHtmlToPdf SDK
└── iText SDK
```
- 所有引擎作为 SDK 集成
- 单服务器部署
- 适合资源有限的场景

### 方案二：中型项目（1000-10000 次/天）
**混合部署方案**
```
应用服务器                     Chrome 服务器
├── 主应用                     ├── Node.js
├── Flying-Saucer SDK   HTTP   ├── Puppeteer
├── OpenHtmlToPdf SDK  ────>   └── Chrome
└── iText SDK
```
- 轻量级引擎使用 SDK
- Chrome 独立部署
- 平衡性能和成本

### 方案三：大型项目（> 10000 次/天）
**完全微服务化**
```
           API Gateway
                │
    ┌───────────┼───────────┐
    │           │           │
Flying-Saucer  Chrome    iText
  Service     Service   Service
    │           │           │
  [K8s Pod]  [K8s Pod]  [K8s Pod]
  (1-5 副本)  (5-20 副本) (1-5 副本)
```
- 每个引擎独立服务
- Kubernetes 管理
- 自动扩缩容
- 高可用保证

### Docker Compose 示例（混合部署）
```yaml
version: '3.8'

services:
  # 主应用（包含 SDK 引擎）
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      - PDF_CHROME_SERVICE_URL=http://chrome:3000
    depends_on:
      - chrome

  # Chrome 转换服务
  chrome:
    image: browserless/chrome:latest
    ports:
      - "3000:3000"
    environment:
      - MAX_CONCURRENT_SESSIONS=10
      - CONNECTION_TIMEOUT=60000
      - MAX_QUEUE_LENGTH=100
    deploy:
      resources:
        limits:
          memory: 2G
        reservations:
          memory: 1G

  # Redis 缓存（可选）
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
```

### Kubernetes 部署示例
```yaml
# chrome-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: chrome-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: chrome-service
  template:
    metadata:
      labels:
        app: chrome-service
    spec:
      containers:
      - name: chrome
        image: browserless/chrome:latest
        ports:
        - containerPort: 3000
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
        env:
        - name: MAX_CONCURRENT_SESSIONS
          value: "10"
---
apiVersion: v1
kind: Service
metadata:
  name: chrome-service
spec:
  selector:
    app: chrome-service
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
---
# HPA 自动扩缩容
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: chrome-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: chrome-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

## 成本分析

### SDK 模式成本
| 项目 | 成本 |
|------|------|
| 服务器升级 | +20% CPU/内存 |
| 运维成本 | 低 |
| 开发成本 | 低 |
| 网络成本 | 无 |
| **总体成本** | **低** |

### 独立服务模式成本
| 项目 | 成本 |
|------|------|
| Chrome 服务器 | 2-4 核 CPU, 4-8GB 内存 |
| 运维成本 | 高（需要监控、日志、备份） |
| 开发成本 | 中（需要 API 开发） |
| 网络成本 | 有（API 调用） |
| **总体成本** | **中-高** |

## 性能对比

| 部署方式 | 响应时间 | 并发能力 | 资源利用率 | 故障影响 |
|----------|----------|----------|------------|----------|
| SDK 集成 | 最快（<100ms） | 受限于主应用 | 高 | 影响主应用 |
| 独立服务 | 较慢（+50-200ms） | 可独立扩展 | 中 | 隔离 |
| 微服务化 | 慢（+100-500ms） | 无限扩展 | 低 | 完全隔离 |

## 总结

选择合适的 PDF 转换引擎需要综合考虑：

1. **功能需求**：是否需要 JavaScript、CSS3、PDF 高级特性
2. **性能要求**：转换速度、并发能力、资源消耗
3. **质量要求**：输出质量、格式兼容性、还原度
4. **成本因素**：开源 vs 商业许可、运维成本
5. **技术栈**：团队技术能力、现有系统集成
6. **部署方式**：SDK 集成 vs 独立服务，根据项目规模选择

**部署建议：**
- **SDK 引擎**（Flying-Saucer、OpenHtmlToPdf、iText）：直接集成，适合中小规模
- **独立服务**（Chrome/Puppeteer）：单独部署，适合需要 JavaScript 支持的场景
- **混合方案**：结合两者优势，是多数项目的最佳选择

建议采用多引擎策略，根据不同场景自动选择最优引擎，既保证质量又优化性能。

---

**文档版本**：v1.1  
**创建日期**：2024年12月19日  
**最后更新**：2024年12月19日（添加部署方式详解）  
**维护团队**：技术架构组