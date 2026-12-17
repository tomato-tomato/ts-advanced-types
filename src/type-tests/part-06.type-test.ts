import type { Equal, Expect } from "../type-utils/assert.js";
import type {
	DashScopeChunk,
	DeepSeekChunk,
	OpenAiChunk,
	Provider,
	QwenCompatChunk,
	RawByProvider,
} from "../types/wire.js";
import type { StreamEvent, StreamEventName } from "../types/stream-event.js";
import {
	STREAM_EVENT_NAMES,
	isStreamEventName,
} from "../types/stream-event.js";
import type {
	Normalizer,
	OpenAiCompatibleProvider,
} from "../type-utils/normalize.js";
import { deepseekNormalizer } from "../type-utils/normalize-deepseek.js";
import { qwenCompatNormalizer } from "../type-utils/normalize-qwen-compat.js";
import { dashScopeNormalizer } from "../type-utils/normalize-qwen-native.js";
import { cumulativeToDelta } from "../type-utils/normalize-cumulative.js";
import { parseChunk } from "../type-utils/parse-chunk.js";

type cases = [
	// 5 家厂商 / 6 种协议：Provider 与 RawByProvider 一一对应
	Expect<
		Equal<
			Provider,
			"openai" | "anthropic" | "ollama" | "deepseek" | "qwen" | "qwen-native"
		>
	>,
	Expect<Equal<keyof RawByProvider, Provider>>,

	// 九成员名单：Part 5 加了 reasoning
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

	// reasoning 载荷；usage 新增可选 cachedTokens
	Expect<
		Equal<
			Extract<StreamEvent, { type: "reasoning" }>,
			{ type: "reasoning"; provider: Provider } & { text: string }
		>
	>,
	Expect<
		Equal<
			Extract<StreamEvent, { type: "usage" }>["cachedTokens"],
			number | undefined
		>
	>,

	// Qwen 兼容模式 = OpenAI 形状，不需要新类型
	Expect<Equal<QwenCompatChunk, OpenAiChunk>>,
	// 原生 DashScope 的 finish_reason 是 string（"null" 也是字符串），不是 null
	Expect<
		Equal<DashScopeChunk["output"]["choices"][number]["finish_reason"], string>
	>,

	// 新适配器：吃自己的 raw，吐 StreamEvent[]
	Expect<
		Equal<Normalizer<DeepSeekChunk>, (chunk: DeepSeekChunk) => StreamEvent[]>
	>,
	Expect<
		Equal<ReturnType<ReturnType<typeof deepseekNormalizer>>, StreamEvent[]>
	>,
	Expect<
		Equal<ReturnType<ReturnType<typeof qwenCompatNormalizer>>, StreamEvent[]>
	>,
	Expect<
		Equal<ReturnType<ReturnType<typeof dashScopeNormalizer>>, StreamEvent[]>
	>,
	Expect<
		Equal<ReturnType<typeof cumulativeToDelta>, Normalizer<DashScopeChunk>>
	>,
	Expect<Equal<OpenAiCompatibleProvider, "openai" | "qwen">>,
];

// 负向 1：reasoning 事件必须带 text
// @ts-expect-error reasoning 事件必须带 text
const noText: StreamEvent = { type: "reasoning", provider: "deepseek" };

// 负向 2：DashScope 的 finish_reason 不接受 null（协议里写的是字符串 "null"）
// @ts-expect-error finish_reason 是 string，不是 null
const badFinish: DashScopeChunk["output"]["choices"][number]["finish_reason"] =
	null;

// 负向 3：Provider 里没有 "kimi"
// @ts-expect-error 未知 provider 过不去
const badProvider: Provider = "kimi";

// 运行时：名单里每个名字，守卫都要认
for (const name of STREAM_EVENT_NAMES) {
	if (!isStreamEventName(name)) {
		throw new Error(`名单里有 ${name}，isStreamEventName 却不认`);
	}
}

// parseChunk 能读回 reasoning 与带 cachedTokens 的 usage
const reasoning = parseChunk({
	type: "reasoning",
	provider: "deepseek",
	text: "想",
});
if (reasoning.type !== "reasoning") throw new Error("应当是 reasoning");
const usage = parseChunk({
	type: "usage",
	provider: "deepseek",
	inputTokens: 1,
	outputTokens: 2,
	cachedTokens: 3,
});
if (usage.type !== "usage" || usage.cachedTokens !== 3) {
	throw new Error("cachedTokens 没读回来");
}

export { badFinish, badProvider, noText, reasoning, usage };
