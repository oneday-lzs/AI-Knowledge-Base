import axios from 'axios';
import {
	calculator,
	getCurrentTime,
	weatherLookup,
	unitConverter,
} from './tools/index.js';

// DeepSeekAgent 类：封装与 DeepSeek API 交互和工具调用逻辑
export class DeepSeekAgent {
	constructor() {
		this.apiKey = process.env.DEEPSEEK_API_KEY;
		this.apiUrl = 'https://api.deepseek.com/chat/completions';
		this.memories = new Map(); // 会话记忆存储
		this.tools = [
			{
				name: 'calculator',
				description: '计算数学表达式，支持 +, -, *, /, **, sqrt() 等',
				execute: calculator,
				example: '计算 (15 + 23) * 2',
			},
			{
				name: 'get_current_time',
				description: '获取当前日期、时间和星期几',
				execute: getCurrentTime,
				example: '现在几点了？',
			},
			{
				name: 'weather_lookup',
				description: '查询城市天气信息',
				execute: weatherLookup,
				example: '北京天气怎么样？',
			},
			{
				name: 'unit_converter',
				description: '单位换算，支持距离、温度等',
				execute: unitConverter,
				example: '10公里等于多少米？',
			},
		];
	}

	// 获取可用的工具列表
	getAvailableTools() {
		return this.tools.map((tool) => ({
			name: tool.name,
			description: tool.description,
			example: tool.example,
		}));
	}

	// 调用DeepSeek API
	async callDeepSeekAPI(messages, tools = null) {
		try {
			const payload = {
				model: 'deepseek-chat',
				messages: messages,
				temperature: 0.3,
				max_tokens: 2000,
			};

			if (tools && tools.length > 0) {
				payload.tools = tools;
				payload.tool_choice = 'auto';
			}

			const response = await axios.post(this.apiUrl, payload, {
				headers: {
					Authorization: `Bearer ${this.apiKey}`,
					'Content-Type': 'application/json',
				},
			});

			return response.data.choices[0].message;
		} catch (error) {
			console.error(
				'DeepSeek API 调用失败:',
				error.response?.data || error.message,
			);
			throw new Error(`API调用失败: ${error.message}`);
		}
	}

	// 解析工具调用
	parseToolCall(message) {
		if (message.tool_calls && message.tool_calls.length > 0) {
			return message.tool_calls[0];
		}
		return null;
	}

	// 执行工具
	async executeTool(toolCall) {
		const toolName = toolCall.function.name;
		const toolArgs = JSON.parse(toolCall.function.arguments);

		const tool = this.tools.find((t) => t.name === toolName);
		if (!tool) {
			throw new Error(`未知工具: ${toolName}`);
		}

		return await tool.execute(toolArgs);
	}

	// 处理消息
	async processMessage(userMessage, sessionId = 'default') {
		try {
			// 获取或创建会话记忆
			if (!this.memories.has(sessionId)) {
				this.memories.set(sessionId, []);
			}
			const sessionMemory = this.memories.get(sessionId);

			// 构建工具定义（DeepSeek格式）
			const toolDefinitions = this.tools.map((tool) => ({
				type: 'function',
				function: {
					name: tool.name,
					description: tool.description,
					parameters: {
						type: 'object',
						properties: this.getToolParameters(tool.name),
						required: this.getRequiredParameters(tool.name),
					},
				},
			}));

			// 构建消息历史
			const messages = [
				{
					role: 'system',
					content: `你是一个智能助手，可以使用工具来帮助用户。
          
          可用工具：
          ${this.tools.map((t) => `- ${t.name}: ${t.description}`).join('\n')}
          
          使用指南：
          1. 仔细分析用户需求
          2. 选择最合适的工具
          3. 如果有多个需求，逐步处理
          4. 给出清晰、友好的回答`,
				},
				...sessionMemory.slice(-10), // 保留最近10条消息
				{ role: 'user', content: userMessage },
			];

			// 第一次调用：让模型决定是否使用工具
			console.log('🤔 Agent 正在思考...');
			const firstResponse = await this.callDeepSeekAPI(
				messages,
				toolDefinitions,
			);

			const toolCall = this.parseToolCall(firstResponse);

			if (toolCall) {
				console.log(
					`🛠️  Agent 决定使用工具: ${toolCall.function.name}`,
				);

				// 执行工具
				const toolResult = await this.executeTool(toolCall);
				console.log(
					`✅ 工具执行结果: ${toolResult.substring(0, 100)}...`,
				);

				// 第二次调用：将工具结果发送给模型
				const secondMessages = [
					...messages,
					firstResponse,
					{
						role: 'tool',
						content: toolResult,
						tool_call_id: toolCall.id,
					},
				];

				const finalResponse = await this.callDeepSeekAPI(
					secondMessages,
				);

				// 更新记忆
				sessionMemory.push(
					{ role: 'user', content: userMessage },
					finalResponse,
				);

				return {
					success: true,
					response: finalResponse.content,
					tool_used: toolCall.function.name,
					tool_result: toolResult,
				};
			} else {
				// 不需要工具，直接回复
				sessionMemory.push(
					{ role: 'user', content: userMessage },
					firstResponse,
				);

				return {
					success: true,
					response: firstResponse.content,
					tool_used: null,
				};
			}
		} catch (error) {
			console.error('处理消息时出错:', error);
			return {
				success: false,
				error: error.message,
				response: '抱歉，处理您的请求时出现了问题。',
			};
		}
	}

	// 工具参数定义
	getToolParameters(toolName) {
		const parameters = {
			calculator: {
				expression: {
					type: 'string',
					description: '数学表达式，如 "3 + 5 * 2" 或 "sqrt(16)"',
				},
			},
			get_current_time: {
				query: {
					type: 'string',
					description: '查询内容，通常是空字符串或"现在几点了"',
				},
			},
			weather_lookup: {
				city: {
					type: 'string',
					description: '城市名称，如"北京"、"上海"',
				},
			},
			unit_converter: {
				query: {
					type: 'string',
					description:
						'换算表达式，如"10公里 to 米"或"32华氏度 to 摄氏度"',
				},
			},
		};

		return parameters[toolName] || {};
	}

	// 获取必需参数
	getRequiredParameters(toolName) {
		const required = {
			calculator: ['expression'],
			weather_lookup: ['city'],
			unit_converter: ['query'],
			get_current_time: [],
		};

		return required[toolName] || [];
	}
}

// 创建Agent的工厂函数
export function createAgent() {
	return new DeepSeekAgent();
}
