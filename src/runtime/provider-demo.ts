import type { StreamEvent } from "../types/stream-event.js";
import type {
	DashScopeChunk,
	DeepSeekChunk,
	QwenCompatChunk,
} from "../types/wire.js";
import { deepseekNormalizer } from "../type-utils/normalize-deepseek.js";
import { qwenCompatNormalizer } from "../type-utils/normalize-qwen-compat.js";
import { dashScopeNormalizer } from "../type-utils/normalize-qwen-native.js";
import { cumulativeToDelta } from "../type-utils/normalize-cumulative.js";
import { ParseError, parseChunk } from "../type-utils/parse-chunk.js";
import { render } from "./render.js";

function run(label: string, events: StreamEvent[]): void {
	console.log(`--- ${label} ---`);
	for (const evt of events) {
		console.log(render(evt));
	}
}

// DeepSeek：思考模式 + 最后一块同时带 finish_reason 与 usage。
const deepseekRaw: DeepSeekChunk[] = [
	{
		id: "chatcmpl-ds-1",
		object: "chat.completion.chunk",
		model: "deepseek-reasoner",
		choices: [
			{
				index: 0,
				delta: { reasoning_content: "9.11 比 9.8 大 " },
				finish_reason: null,
			},
		],
	},
	{
		id: "chatcmpl-ds-1",
		object: "chat.completion.chunk",
		model: "deepseek-reasoner",
		choices: [
			{ index: 0, delta: { reasoning_content: "0.31。" }, finish_reason: null },
		],
	},
	{
		id: "chatcmpl-ds-1",
		object: "chat.completion.chunk",
		model: "deepseek-reasoner",
		choices: [
			{ index: 0, delta: { content: "9.11 更大。" }, finish_reason: null },
		],
	},
	{
		id: "chatcmpl-ds-1",
		object: "chat.completion.chunk",
		model: "deepseek-reasoner",
		choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
		usage: {
			prompt_tokens: 12,
			completion_tokens: 8,
			prompt_cache_hit_tokens: 0,
			prompt_cache_miss_tokens: 12,
		},
	},
];

// Qwen 兼容模式：和 OpenAI 一模一样，usage 落在 choices 为空数组的最后一块里。
const qwenCompatRaw: QwenCompatChunk[] = [
	{
		id: "chatcmpl-qw-1",
		object: "chat.completion.chunk",
		model: "qwen-plus",
		choices: [{ index: 0, delta: { content: "我" }, finish_reason: null }],
		usage: null,
	},
	{
		id: "chatcmpl-qw-1",
		object: "chat.completion.chunk",
		model: "qwen-plus",
		choices: [{ index: 0, delta: { content: "是千问" }, finish_reason: null }],
		usage: null,
	},
	{
		id: "chatcmpl-qw-1",
		object: "chat.completion.chunk",
		model: "qwen-plus",
		choices: [{ index: 0, delta: { content: "" }, finish_reason: "stop" }],
		usage: null,
	},
	{
		id: "chatcmpl-qw-1",
		object: "chat.completion.chunk",
		model: "qwen-plus",
		choices: [],
		usage: { prompt_tokens: 22, completion_tokens: 17 },
	},
];

// Qwen 原生 DashScope（incremental_output: true）：finish_reason 是字符串 "null"。
const qwenNativeRaw: DashScopeChunk[] = [
	{
		output: {
			choices: [
				{
					message: { role: "assistant", content: "我" },
					finish_reason: "null",
				},
			],
		},
		usage: { input_tokens: 11, output_tokens: 1, total_tokens: 12 },
		request_id: "req-qw-1",
	},
	{
		output: {
			choices: [
				{
					message: { role: "assistant", content: "是千问" },
					finish_reason: "null",
				},
			],
		},
		usage: { input_tokens: 11, output_tokens: 4, total_tokens: 15 },
		request_id: "req-qw-1",
	},
	{
		output: {
			choices: [
				{ message: { role: "assistant", content: "" }, finish_reason: "stop" },
			],
		},
		usage: {
			input_tokens: 11,
			output_tokens: 5,
			total_tokens: 16,
			prompt_tokens_details: { cached_tokens: 0 },
		},
		request_id: "req-qw-1",
	},
];

// Qwen 原生（incremental_output: false）：每块给的是累计全文。
const cumulativeRaw: DashScopeChunk[] = [
	{
		output: {
			choices: [
				{
					message: { role: "assistant", content: "Hel" },
					finish_reason: "null",
				},
			],
		},
		usage: { input_tokens: 11, output_tokens: 1, total_tokens: 12 },
		request_id: "req-qw-2",
	},
	{
		output: {
			choices: [
				{
					message: { role: "assistant", content: "Hello" },
					finish_reason: "null",
				},
			],
		},
		usage: { input_tokens: 11, output_tokens: 3, total_tokens: 14 },
		request_id: "req-qw-2",
	},
	{
		output: {
			choices: [
				{
					message: { role: "assistant", content: "Hello!" },
					finish_reason: "stop",
				},
			],
		},
		usage: { input_tokens: 11, output_tokens: 6, total_tokens: 17 },
		request_id: "req-qw-2",
	},
];

const deepseek = deepseekNormalizer();
const qwenCompat = qwenCompatNormalizer();
const qwenNative = dashScopeNormalizer("qwen-plus");
const cumulative = cumulativeToDelta(() => dashScopeNormalizer("qwen-plus"));

run(
	"deepseek",
	deepseekRaw.flatMap((c) => deepseek(c)),
);
run(
	"qwen-compat",
	qwenCompatRaw.flatMap((c) => qwenCompat(c)),
);
run(
	"qwen-native (incremental)",
	qwenNativeRaw.flatMap((c) => qwenNative(c)),
);
run(
	"qwen-native (cumulative → delta)",
	cumulativeRaw.flatMap((c) => cumulative(c)),
);

// 错误示范：把字符串 "null" 当真值判断——每一块都会被当成结束。
const naive = qwenNativeRaw.map((c) => {
	const fr = c.output.choices[0].finish_reason;
	return fr ? `done(${fr})` : "继续";
});
console.log("--- 错误示范：if (finish_reason) ---");
console.log(naive.join(" "));

console.log("--- parseChunk ---");
const reasoningEvt = parseChunk({
	type: "reasoning",
	provider: "deepseek",
	text: "先想一步",
});
console.log("reasoning:", render(reasoningEvt));
const usageEvt = parseChunk({
	type: "usage",
	provider: "deepseek",
	inputTokens: 12,
	outputTokens: 8,
	cachedTokens: 4,
});
console.log(
	"usage:",
	render(usageEvt),
	"cached=",
	usageEvt.type === "usage" ? usageEvt.cachedTokens : undefined,
);
try {
	parseChunk({ type: "text", provider: "kimi", text: "x" });
	console.log("✘ 本该失败：kimi");
} catch (e) {
	console.log("拒绝 kimi →", e instanceof ParseError ? e.message : String(e));
}
