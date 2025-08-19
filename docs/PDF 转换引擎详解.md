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

## 总结

选择合适的 PDF 转换引擎需要综合考虑：

1. **功能需求**：是否需要 JavaScript、CSS3、PDF 高级特性
2. **性能要求**：转换速度、并发能力、资源消耗
3. **质量要求**：输出质量、格式兼容性、还原度
4. **成本因素**：开源 vs 商业许可、运维成本
5. **技术栈**：团队技术能力、现有系统集成

建议采用多引擎策略，根据不同场景自动选择最优引擎，既保证质量又优化性能。

---

**文档版本**：v1.0  
**创建日期**：2024年12月19日  
**维护团队**：技术架构组