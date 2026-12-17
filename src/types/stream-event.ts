import type { Provider } from "./wire.js";

// 三家“结束”词表归一化后的结果：stop（正常收尾）/ length（撞到长度上限）
// / toolUse（要求调工具）/ error（出错中断）。
export type FinishReason = "stop" | "length" | "toolUse" | "error";

// 九种事件的载荷，不含 type 与 provider —— 那两个字段由下面的映射统一注入。
// ping 不带载荷，所以是 {}（它表示“没有字段要读”，不是精确的空对象类型）。
export type StreamEventMap = {
	start: { model: string; id: string };
	text: { text: string };
	reasoning: { text: string };
	toolCall: { index: number; id: string; name: string };
	toolArgs: { index: number; delta: string };
	usage: { inputTokens: number; outputTokens: number; cachedTokens?: number };
	done: { reason: FinishReason };
	error: { message: string; retryable: boolean };
	ping: {};
};

export type StreamEventName = keyof StreamEventMap;

// 一行把 type 与 provider 注入每个成员：{ type: K; provider: Provider } & StreamEventMap[K]。
// 写成映射再索引，就不用在八个成员里各抄一遍公共字段。
export type StreamEvent = {
	[K in StreamEventName]: { type: K; provider: Provider } & StreamEventMap[K];
}[StreamEventName];

// 运行时名单：守卫和断言都靠它，顺序与 StreamEventMap 的键一致。
export const STREAM_EVENT_NAMES = [
	"start",
	"text",
	"reasoning",
	"toolCall",
	"toolArgs",
	"usage",
	"done",
	"error",
	"ping",
] as const;

export function isStreamEventName(x: string): x is StreamEventName {
	return (STREAM_EVENT_NAMES as readonly string[]).includes(x);
}
