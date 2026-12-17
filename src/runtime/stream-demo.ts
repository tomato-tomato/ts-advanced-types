import { render } from "./render.js";
import type { StreamEvent } from "../types/stream-event.js";
import type {
	AnthropicEvent,
	OllamaChunk,
	OpenAiChunk,
} from "../types/wire.js";
import {
	anthropicNormalizer,
	ollamaNormalizer,
	openAiNormalizer,
} from "../type-utils/normalize.js";
import { ParseError, parseChunk } from "../type-utils/parse-chunk.js";

const openAiRaw: OpenAiChunk[] = [
	{
		id: "chatcmpl-1",
		object: "chat.completion.chunk",
		model: "gpt-4o-mini",
		choices: [{ index: 0, delta: { content: "Hel" }, finish_reason: null }],
	},
	{
		id: "chatcmpl-1",
		object: "chat.completion.chunk",
		model: "gpt-4o-mini",
		choices: [{ index: 0, delta: { content: "lo" }, finish_reason: null }],
	},
	{
		id: "chatcmpl-1",
		object: "chat.completion.chunk",
		model: "gpt-4o-mini",
		choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
	},
	{
		id: "chatcmpl-1",
		object: "chat.completion.chunk",
		model: "gpt-4o-mini",
		choices: [],
		usage: { prompt_tokens: 9, completion_tokens: 2 },
	},
];

const anthropicRaw: AnthropicEvent[] = [
	{
		type: "message_start",
		message: {
			id: "msg_01",
			model: "claude-sonnet-4-5",
			usage: { input_tokens: 25, output_tokens: 1 },
		},
	},
	{ type: "ping" },
	{
		type: "content_block_start",
		index: 0,
		content_block: { type: "text", text: "" },
	},
	{
		type: "content_block_delta",
		index: 0,
		delta: { type: "text_delta", text: "Hel" },
	},
	{
		type: "content_block_delta",
		index: 0,
		delta: { type: "text_delta", text: "lo" },
	},
	{ type: "content_block_stop", index: 0 },
	{
		type: "content_block_start",
		index: 1,
		content_block: { type: "tool_use", id: "toolu_01", name: "get_weather" },
	},
	{
		type: "content_block_delta",
		index: 1,
		delta: { type: "input_json_delta", partial_json: '{"city":' },
	},
	{
		type: "content_block_delta",
		index: 1,
		delta: { type: "input_json_delta", partial_json: ' "Tokyo"}' },
	},
	{
		type: "message_delta",
		delta: { stop_reason: "tool_use" },
		usage: { output_tokens: 15 },
	},
	{ type: "message_stop" },
];

const ollamaRaw: OllamaChunk[] = [
	{
		model: "llama3.2",
		created_at: "2026-12-09T10:00:00Z",
		message: { role: "assistant", content: "Hel" },
		done: false,
	},
	{
		model: "llama3.2",
		created_at: "2026-12-09T10:00:01Z",
		message: { role: "assistant", content: "lo" },
		done: false,
	},
	{
		model: "llama3.2",
		created_at: "2026-12-09T10:00:02Z",
		message: { role: "assistant", content: "" },
		done: true,
		done_reason: "stop",
		prompt_eval_count: 26,
		eval_count: 282,
	},
];

const overloaded: AnthropicEvent[] = [
	{ type: "error", error: { type: "overloaded_error", message: "Overloaded" } },
];

function run(label: string, events: StreamEvent[]): void {
	console.log(`--- ${label} ---`);
	for (const evt of events) {
		console.log(render(evt));
	}
}

const openAi = openAiNormalizer();
const anthropic = anthropicNormalizer();
const ollama = ollamaNormalizer();

const openAiEvents = openAiRaw.flatMap((c) => openAi(c));
const anthropicEvents = anthropicRaw.flatMap((e) => anthropic(e));
const ollamaEvents = ollamaRaw.flatMap((c) => ollama(c));

run("openai", openAiEvents);
run("anthropic", anthropicEvents);
run("ollama", ollamaEvents);
run(
	"anthropic/overloaded",
	overloaded.flatMap((e) => anthropic(e)),
);

// 分片参数：先拼再解析。三段 JSON 文本单独看都不是合法 JSON。
const parts = anthropicEvents.flatMap((e) =>
	e.type === "toolArgs" ? [e.delta] : [],
);
console.log("--- assemble ---");
console.log("片段：", JSON.stringify(parts));
console.log("拼接后：", parts.join(""));
console.log("解析结果：", JSON.stringify(JSON.parse(parts.join(""))));

// 反序列化：从队列读回来的归一化 JSON，逐条校验。
console.log("--- parseChunk ---");
const queued = JSON.stringify(anthropicEvents[0]);
console.log("合法：", render(parseChunk(JSON.parse(queued))));
for (const bad of [
	'{"type":"text","provider":"openai"}',
	'{"type":"nope","provider":"openai"}',
	"42",
]) {
	try {
		parseChunk(JSON.parse(bad));
		console.log("✘ 本该失败：", bad);
	} catch (e) {
		console.log(
			`拒绝 ${bad} → ${e instanceof ParseError ? e.message : String(e)}`,
		);
	}
}
