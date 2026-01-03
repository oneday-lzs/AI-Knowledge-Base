// 计算器工具
export function calculator(args) {
	try {
		const { expression } = args;
		if (!expression) {
			return '错误：请提供数学表达式';
		}

		// 安全计算（实际项目中应使用更安全的方式）
		const safeEval = (expr) => {
			const safeGlobals = {
				Math: Math,
				PI: Math.PI,
				E: Math.E,
				sqrt: Math.sqrt,
				sin: Math.sin,
				cos: Math.cos,
				tan: Math.tan,
				log: Math.log,
				exp: Math.exp,
				pow: Math.pow,
				abs: Math.abs,
				round: Math.round,
				floor: Math.floor,
				ceil: Math.ceil,
			};

			const func = new Function(
				...Object.keys(safeGlobals),
				`return ${expr}`,
			);
			return func(...Object.values(safeGlobals));
		};

		const result = safeEval(expression);
		return `计算 ${expression} = ${result}`;
	} catch (error) {
		return `计算错误: ${error.message}`;
	}
}

// 时间工具
export function getCurrentTime(args) {
	const now = new Date();
	const options = {
		timeZone: 'Asia/Shanghai',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		weekday: 'long',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hour12: false,
	};

	const formatter = new Intl.DateTimeFormat('zh-CN', options);
	const parts = formatter.formatToParts(now);

	const result = {};
	parts.forEach((part) => {
		result[part.type] = part.value;
	});

	return `当前时间：${result.year}年${result.month}${result.day}日 ${result.weekday}
${result.hour}:${result.minute}:${result.second} (北京时间)`;
}

// 天气工具（模拟）
export function weatherLookup(args) {
	const { city } = args;
	if (!city) {
		return '错误：请提供城市名称';
	}

	const weatherData = {
		北京: {
			condition: '🌤️ 晴天',
			temp: '15°C ~ 25°C',
			humidity: '45%',
			wind: '3级北风',
			advice: '适合户外活动，注意防晒',
		},
		上海: {
			condition: '☁️ 多云',
			temp: '18°C ~ 28°C',
			humidity: '65%',
			wind: '2级东南风',
			advice: '天气舒适，适合出行',
		},
		广州: {
			condition: '🌧️ 小雨',
			temp: '22°C ~ 30°C',
			humidity: '85%',
			wind: '2级南风',
			advice: '记得带伞，注意防潮',
		},
		深圳: {
			condition: '⛅ 阴天',
			temp: '23°C ~ 31°C',
			humidity: '70%',
			wind: '3级东风',
			advice: '天气闷热，注意补水',
		},
		杭州: {
			condition: '🌤️ 晴转多云',
			temp: '16°C ~ 27°C',
			humidity: '60%',
			wind: '2级微风',
			advice: '适合出游，西湖美景正当时',
		},
	};

	const data = weatherData[city];
	if (data) {
		return `${city}天气：
  • 天气状况：${data.condition}
  • 温度范围：${data.temp}
  • 湿度：${data.humidity}
  • 风力：${data.wind}
  • 建议：${data.advice}`;
	} else {
		const availableCities = Object.keys(weatherData).join('、');
		return `抱歉，暂时没有${city}的天气数据。支持的城市：${availableCities}`;
	}
}

// 单位换算工具
export function unitConverter(args) {
	try {
		const { query } = args;
		if (!query) {
			return '错误：请提供换算表达式';
		}

		const patterns = [
			// 距离换算
			{
				regex: /(\d+(?:\.\d+)?)\s*(公里|km|千米)\s*(?:to|转|到)?\s*(米|m)/i,
				convert: (value) => ({ result: value * 1000, unit: '米' }),
			},
			{
				regex: /(\d+(?:\.\d+)?)\s*(米|m)\s*(?:to|转|到)?\s*(公里|km|千米)/i,
				convert: (value) => ({ result: value / 1000, unit: '公里' }),
			},
			// 温度换算
			{
				regex: /(\d+(?:\.\d+)?)\s*[°度]?[Ff华]\s*(?:to|转|到)?\s*[°度]?[Cc摄]/i,
				convert: (value) => ({
					result: ((value - 32) * 5) / 9,
					unit: '摄氏度',
					formula: `(${value}°F - 32) × 5/9`,
				}),
			},
			{
				regex: /(\d+(?:\.\d+)?)\s*[°度]?[Cc摄]\s*(?:to|转|到)?\s*[°度]?[Ff华]/i,
				convert: (value) => ({
					result: (value * 9) / 5 + 32,
					unit: '华氏度',
					formula: `${value}°C × 9/5 + 32`,
				}),
			},
			// 重量换算
			{
				regex: /(\d+(?:\.\d+)?)\s*(千克|kg|公斤)\s*(?:to|转|到)?\s*(克|g)/i,
				convert: (value) => ({ result: value * 1000, unit: '克' }),
			},
			{
				regex: /(\d+(?:\.\d+)?)\s*(克|g)\s*(?:to|转|到)?\s*(千克|kg|公斤)/i,
				convert: (value) => ({ result: value / 1000, unit: '千克' }),
			},
		];

		for (const pattern of patterns) {
			const match = query.match(pattern.regex);
			if (match) {
				const value = parseFloat(match[1]);
				const conversion = pattern.convert(value);

				let response = `换算结果：${value}${
					match[2]
				} = ${conversion.result.toFixed(2)}${conversion.unit}`;
				if (conversion.formula) {
					response += `\n计算公式：${conversion.formula}`;
				}
				return response;
			}
		}

		return `无法识别的换算格式。请尝试类似："10公里 to 米" 或 "32华氏度 to 摄氏度"`;
	} catch (error) {
		return `换算错误: ${error.message}`;
	}
}
