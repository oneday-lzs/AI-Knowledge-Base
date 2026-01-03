# DeepSeek AI Agent 演示项目

一个基于 DeepSeek API 的智能 AI Agent 演示项目，支持多种工具调用功能。

## 📁 项目目录结构

点击目录名称可快速跳转到对应文件：

- [📂 src/](./src/) - 源代码目录
  - [📄 index.js](./src/index.js) - Express 服务器入口文件
  - [📄 agent.js](./src/agent.js) - DeepSeekAgent 核心类
  - [📂 tools/](./src/tools/) - 工具函数目录
    - [📄 index.js](./src/tools/index.js) - 工具函数集合（计算器、时间、天气、单位换算）
  - [📂 utils/](./src/utils/) - 工具函数目录
- [📂 public/](./public/) - 静态资源目录
  - [📄 index.html](./public/index.html) - 前端界面
- [📄 package.json](./package.json) - 项目依赖配置
- [📄 README.md](./README.md) - 项目说明文档

## 📋 项目简介

本项目是一个完整的 AI Agent 系统，集成了 DeepSeek 大语言模型，能够智能地调用各种工具来帮助用户完成任务。项目包含前端界面和后端服务，提供了友好的交互体验。

## ✨ 功能特性

-   🤖 **智能对话**：基于 DeepSeek API 的自然语言对话
-   🛠️ **工具调用**：AI 可以自动判断并调用合适的工具
-   🧮 **数学计算**：支持复杂的数学表达式计算
-   ⏰ **时间查询**：获取当前日期和时间信息
-   🌤️ **天气查询**：查询指定城市的天气信息（模拟数据）
-   📏 **单位换算**：支持距离、温度、重量等单位的换算
-   💾 **会话记忆**：支持多会话管理，保留对话上下文
-   🎨 **现代化 UI**：美观的渐变界面设计，响应式布局

## 🚀 快速开始

### 环境要求

-   Node.js >= 14.0.0
-   npm 或 yarn

### 安装步骤

1. **克隆项目**

```bash
git clone <repository-url>
cd deepseek-agent-demo
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

在项目根目录创建 `.env` 文件，添加以下内容：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
PORT=3000
```

> 注意：请将 `your_deepseek_api_key_here` 替换为你的实际 DeepSeek API 密钥。

4. **启动服务**

```bash
npm start
```

或者使用开发模式（自动重启）：

```bash
npm run dev
```

5. **访问应用**

打开浏览器访问：`http://localhost:3000`

## 📖 使用说明

### API 接口

#### 1. POST /api/chat

发送聊天消息并获取 AI 响应。

**请求体：**

```json
{
	"message": "计算 (15 + 23) * 2",
	"sessionId": "user_1234567890"
}
```

**响应：**

```json
{
	"success": true,
	"response": "计算结果为 76。",
	"tool_used": "calculator",
	"tool_result": "计算 (15 + 23) * 2 = 76"
}
```

#### 2. GET /api/tools

获取所有可用的工具列表。

**响应：**

```json
{
	"tools": [
		{
			"name": "calculator",
			"description": "计算数学表达式，支持 +, -, *, /, **, sqrt() 等",
			"example": "计算 (15 + 23) * 2"
		},
		...
	]
}
```

#### 3. GET /api/health

健康检查接口，用于检查服务状态。

**响应：**

```json
{
	"status": "OK",
	"message": "DeepSeek Agent 服务运行正常",
	"timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 工具说明

#### 1. 计算器 (calculator)

支持基本的数学运算和常用数学函数。

**示例：**

-   "计算 15 + 23 \* 2"
-   "计算 sqrt(16)"
-   "计算 sin(30)"

#### 2. 时间查询 (get_current_time)

获取当前日期和时间信息（北京时间）。

**示例：**

-   "现在几点了？"
-   "今天是几号？"

#### 3. 天气查询 (weather_lookup)

查询指定城市的天气信息（当前为模拟数据）。

**支持的城市：** 北京、上海、广州、深圳、杭州

**示例：**

-   "北京天气怎么样？"
-   "上海今天天气如何？"

#### 4. 单位换算 (unit_converter)

支持多种单位的换算。

**支持的换算类型：**

-   距离：公里 ↔ 米
-   温度：摄氏度 ↔ 华氏度
-   重量：千克 ↔ 克

**示例：**

-   "10 公里等于多少米？"
-   "32 华氏度转摄氏度"
-   "1 千克等于多少克？"

## 🔧 技术栈

-   **后端框架**：Express.js
-   **HTTP 客户端**：Axios
-   **AI 模型**：DeepSeek Chat API
-   **前端**：原生 HTML/CSS/JavaScript
-   **环境变量管理**：dotenv

## 📝 代码说明

项目中的所有代码文件都包含详细的行注释，方便理解和维护：

-   `src/index.js`：Express 服务器配置和路由定义
-   `src/agent.js`：DeepSeekAgent 类，处理 AI 对话和工具调用逻辑
-   `src/tools/index.js`：各种工具函数的实现
-   `public/index.html`：前端界面和交互逻辑

## 🛠️ 开发指南

### 添加新工具

1. 在 `src/tools/index.js` 中添加工具函数
2. 在 `src/agent.js` 的 `constructor` 中注册新工具
3. 在 `getToolParameters` 和 `getRequiredParameters` 方法中添加参数定义

### 自定义配置

可以在 `src/agent.js` 中修改以下配置：

-   `temperature`：控制 AI 输出的随机性（0-1）
-   `max_tokens`：最大生成 token 数量
-   `sessionMemory.slice(-10)`：保留的对话历史条数

## ⚠️ 注意事项

1. **API 密钥安全**：请妥善保管你的 DeepSeek API 密钥，不要将其提交到版本控制系统
2. **计算器安全**：当前计算器实现使用了 `Function` 构造函数，在生产环境中建议使用更安全的数学计算库（如 `mathjs`）
3. **天气数据**：当前天气数据为模拟数据，实际项目中应接入真实的天气 API
4. **会话存储**：当前使用内存存储会话，服务器重启后会丢失。生产环境建议使用数据库

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请通过 Issue 反馈。

---

**享受与 AI Agent 的对话吧！** 🚀
