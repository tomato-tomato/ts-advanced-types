// 三家 provider 的“线上形状”（wire format）。只保留归一化用得到的字段，
// 真实响应还有 system_fingerprint / logprobs / images 之类的字段，本课不读。
export type Provider =
	| "openai"
	| "anthropic"
	| "ollama"
	| "deepseek"
	| "qwen"
	| "qwen-native";

// OpenAI Chat Completions: onject 恒为 ”chat.completion.chunk“, 内容在 choices[].delta 里
export type OpenAiChunk = {
	id: string;
	object: "chat.completion.chunk";
	model: string;
	choices: {
		index: number;
		delta: {
			content?: string;
			tool_calls?: {
				index: number;
				id?: string;
				function?: { name?: string; arguments?: string };
			}[];
		};
		finish_reason: "stop" | "length" | "tool_calls" | null;
	}[];
	// 只有请求里带 include_usage: true 时才会在末尾出现，那时 choices 是空数组
	usage?: { prompt_tokens: number; completion_tokens: number } | null;
};

// Qwen 兼容模式： 与 OpenAI 逐字相同，不需要新类型
export type QwenCompatChunk = OpenAiChunk;

// Qwen 原生 DashScope：不是 delta 而是 message；finish_reason 是字符串（未结束时为 "null"）；
// usage 每块都有（累计值）；流以 finish_reason 变为非 "null" 结束，没有 [DONE]；
// 响应块里没有 model / id，只有 request_id。
export type DashScopeChunk = {
	output: {
		choices: {
			message: {
				role: "assistant";
				content: string;
				reasoning_content?: string;
			};
			finish_reason: string;
		}[];
	};
	usage: {
		input_tokens: number;
		output_tokens: number;
		total_tokens?: number;
		prompt_tokens_details?: { cached_tokens?: number };
	};
	request_id: string;
};

// Anthropic：每个事件自带 type 字段，生命周期比 OpenAI 多（start / stop / delta）。
export type AnthropicEvent =
	| {
			type: "message_start";
			message: {
				id: string;
				model: string;
				usage: { input_tokens: number; output_tokens: number };
			};
	  }
	| {
			type: "content_block_start";
			index: number;
			content_block:
				| { type: "text"; text: string }
				| { type: "tool_use"; id: string; name: string };
	  }
	| {
			type: "content_block_delta";
			index: number;
			delta:
				| { type: "text_delta"; text: string }
				| { type: "input_json_delta"; partial_json: string };
	  }
	| {
			type: "content_block_stop";
			index: number;
	  }
	| {
			type: "message_delta";
			delta: { stop_reason: "end_turn" | "tool_use" | "max_tokens" | null };
			usage: { output_tokens: number };
	  }
	| { type: "message_stop" }
	| { type: "ping" }
	| { type: "error"; error: { type: string; message: string } };

// Ollama：一行一个 JSON（不是 SSE），没有 type 字段，用 done 收尾；
// 结束那一行顺带给出统计字段（纳秒单位，本课不换算）。
export type OllamaChunk = {
	model: string;
	created_at: string;
	message: {
		role: "assistant";
		content: string;
		tool_calls?: {
			function: { name: string; arguments: Record<string, number> };
		}[];
	};
	done: boolean;
	done_reason?: "stop" | "load" | "unload";
	prompt_eval_count?: number;
	eval_count?: number;
};

export type DeepSeekChunk = {
	id: string;
	object: "chat.completion.chunk";
	model: string;
	choices: {
		index: number;
		delta: { content?: string; reasoning_content?: string };
		finish_reason:
			| "stop"
			| "length"
			| "tool_calls"
			| "content_filter" // 内容安全过滤。触发安全风控或内容审查机制
			| "insufficient_system_resource" // 服务端算力不足或系统繁忙
			| "aborted" // 生成过程被中止
			| null;
	}[];
	usage?: {
		prompt_tokens: number;
		completion_tokens: number;
		prompt_cache_hit_tokens: number;
		prompt_cache_miss_tokens: number;
	} | null;
};

// provider 名 → 该家的 raw 形状。归一化函数靠它取参数类型。
export type RawByProvider = {
	openai: OpenAiChunk;
	anthropic: AnthropicEvent;
	ollama: OllamaChunk;
	deepseek: DeepSeekChunk;
	qwen: QwenCompatChunk;
	"qwen-native": DashScopeChunk;
};
