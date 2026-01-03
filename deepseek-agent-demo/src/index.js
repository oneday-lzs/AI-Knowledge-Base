import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createAgent } from './agent.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 创建Agent实例
const agent = createAgent();

// API路由
// POST /api/chat - 处理用户聊天消息
app.post('/api/chat', async (req, res) => {
	try {
		const { message, sessionId } = req.body;

		if (!message) {
			return res.status(400).json({ error: '消息不能为空' });
		}

		const response = await agent.processMessage(message, sessionId);
		res.json(response);
	} catch (error) {
		console.error('API错误:', error);
		res.status(500).json({
			error: '处理信息时出错',
			details: error.message,
		});
	}
});

// GET /api/tools - 获取所有可用的工具列表
app.get('/api/tools', (req, res) => {
	const tools = agent.getAvailableTools();
	res.json({ tools });
});

// GET /api/health - 健康检查接口
app.get('/api/health', (req, res) => {
	res.json({
		status: 'OK',
		message: 'DeepSeek Agent 服务运行正常',
		timestamp: new Date().toISOString(),
	});
});

// 启动服务器
app.listen(PORT, () => {
	console.log(`🚀 DeepSeek Agent 服务已启动`);
	console.log(`📡 服务地址: http://localhost:${PORT}`);
	console.log(
		`🔧 可用工具: ${agent
			.getAvailableTools()
			.map((t) => t.name)
			.join(', ')}`,
	);
});
