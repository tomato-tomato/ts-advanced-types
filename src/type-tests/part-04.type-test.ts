import type { Equal, Expect } from "../type-utils/assert.js";
import type { StreamEvent, StreamEventName } from "../types/stream-event.js";
import {
	STREAM_EVENT_NAMES,
	isStreamEventName,
} from "../types/stream-event.js";
import type {
	AnthropicEvent,
	OllamaChunk,
	OpenAiChunk,
	Provider,
	RawByProvider,
} from "../types/wire.js";
import type { Normalizer } from "../type-utils/normalize.js";
import {
	anthropicNormalizer,
	ollamaNormalizer,
	openAiNormalizer,
} from "../type-utils/normalize.js";
import { parseChunk } from "../type-utils/parse-chunk.js";

type cases = [
	// 八成员名单：类型层与运行时名单必须对得上
	Expect<
		Equal<
			StreamEventName,
			| "start"
			| "text"
			| "reasoning"
			| "toolCall"
			| "toolArgs"
			| "usage"
			| "done"
			| "error"
			| "ping"
		>
	>,
	Expect<Equal<(typeof STREAM_EVENT_NAMES)[number], StreamEventName>>,

	// 判别字段：整个联合的 type 恰好是八元名单
	Expect<Equal<StreamEvent["type"], StreamEventName>>,

	// 公共字段是映射注入的：成员 = { type, provider } & 载荷
	Expect<
		Equal<
			Extract<StreamEvent, { type: "text" }>,
			{ type: "text"; provider: Provider } & { text: string }
		>
	>,
	Expect<
		Equal<
			Extract<StreamEvent, { type: "done" }>["reason"],
			"stop" | "length" | "toolUse" | "error"
		>
	>,

	// provider 名与 raw 形状表一一对应
	Expect<Equal<keyof RawByProvider, Provider>>,

	// 归一化器：吃 raw，吐事件数组（一个 chunk 可能吐 0 个或多个）
	Expect<Equal<Normalizer<OpenAiChunk>, (chunk: OpenAiChunk) => StreamEvent[]>>,
	Expect<Equal<ReturnType<ReturnType<typeof openAiNormalizer>>, StreamEvent[]>>,
	Expect<
		Equal<ReturnType<ReturnType<typeof anthropicNormalizer>>, StreamEvent[]>
	>,
	Expect<Equal<ReturnType<ReturnType<typeof ollamaNormalizer>>, StreamEvent[]>>,

	// parseChunk：unknown 进去，StreamEvent 出来
	Expect<Equal<Parameters<typeof parseChunk>[0], unknown>>,
	Expect<Equal<ReturnType<typeof parseChunk>, StreamEvent>>,
];

// 负向 1：缺载荷字段过不去
// @ts-expect-error text 事件必须带 text
const noPayload: StreamEvent = { type: "text", provider: "openai" };

// 负向 2：拼错的成员名不是 StreamEvent
const badName: StreamEvent = {
	// @ts-expect-error 没有 "text_delta" 这个成员（那是 Anthropic 的 delta 类型）
	type: "text_delta",
	provider: "anthropic",
	text: "x",
};

// 运行时：名单里每个名字，守卫都要认
for (const name of STREAM_EVENT_NAMES) {
	if (!isStreamEventName(name)) {
		throw new Error(`名单里有 ${name}，isStreamEventName 却不认`);
	}
}

// 三个 raw 形状各自能被自己的归一化器接受
const shapes: [
	OpenAiChunk["object"],
	AnthropicEvent["type"],
	OllamaChunk["done"],
] = ["chat.completion.chunk", "message_start", false];

export { badName, noPayload, shapes };
