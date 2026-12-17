import type { Provider } from "../types/wire.js";
import type { FinishReason, StreamEvent } from "../types/stream-event.js";
import { isStreamEventName } from "../types/stream-event.js";

// 解析失败时抛它，并且把原始输入带在身上——排查时最需要的就是“到底收到了什么”。
export class ParseError extends Error {
	readonly raw: unknown;

	constructor(message: string, raw: unknown) {
		super(message);
		this.name = "ParseError";
		this.raw = raw;
	}
}

function asRecord(x: unknown, what: string): Record<string, unknown> {
	if (typeof x !== "object" || x === null || Array.isArray(x)) {
		throw new ParseError(`${what} 不是 JSON 对象：${JSON.stringify(x)}`, x);
	}
	return x as Record<string, unknown>;
}

function readString(o: Record<string, unknown>, key: string): string {
	const v = o[key];
	if (typeof v !== "string") {
		throw new ParseError(`字段 ${key} 应为 string，实际是 ${typeof v}`, o);
	}
	return v;
}

function readNumber(o: Record<string, unknown>, key: string): number {
	const v = o[key];
	if (typeof v !== "number") {
		throw new ParseError(`字段 ${key} 应为 number，实际是 ${typeof v}`, o);
	}
	return v;
}

function readBoolean(o: Record<string, unknown>, key: string): boolean {
	const v = o[key];
	if (typeof v !== "boolean") {
		throw new ParseError(`字段 ${key} 应为 boolean，实际是 ${typeof v}`, o);
	}
	return v;
}

function readProvider(o: Record<string, unknown>): Provider {
	const v = readString(o, "provider");
	switch (v) {
		case "openai":
		case "anthropic":
		case "ollama":
		case "deepseek":
		case "qwen":
		case "qwen-native":
			return v;
		default:
			throw new ParseError(`未知 provider：${v}`, o);
	}
}

function readFinishReason(o: Record<string, unknown>): FinishReason {
	const v = readString(o, "reason");
	switch (v) {
		case "stop":
		case "length":
		case "toolUse":
		case "error":
			return v;
		default:
			throw new ParseError(`未知结束原因：${v}`, o);
	}
}

// 把未知 JSON 收窄成 StreamEvent。先确认“是对象 → 有 type → type 是八种之一”，
// 再按 type 逐字段读。任何一步不成立都抛 ParseError，绝不用 as 糊过去。
export function parseChunk(raw: unknown): StreamEvent {
	const o = asRecord(raw, "chunk");
	const type = readString(o, "type");
	if (!isStreamEventName(type)) {
		throw new ParseError(`未知事件类型：${type}`, raw);
	}
	const provider = readProvider(o);
	switch (type) {
		case "start":
			return {
				type,
				provider,
				model: readString(o, "model"),
				id: readString(o, "id"),
			};
		case "text":
			return { type, provider, text: readString(o, "text") };
		case "reasoning":
			return { type, provider, text: readString(o, "text") };
		case "toolCall":
			return {
				type,
				provider,
				index: readNumber(o, "index"),
				id: readString(o, "id"),
				name: readString(o, "name"),
			};
		case "toolArgs":
			return {
				type,
				provider,
				index: readNumber(o, "index"),
				delta: readString(o, "delta"),
			};
		case "usage": {
			const usage: Extract<StreamEvent, { type: "usage" }> = {
				type,
				provider,
				inputTokens: readNumber(o, "inputTokens"),
				outputTokens: readNumber(o, "outputTokens"),
			};
			if (o["cachedTokens"] !== undefined) {
				usage.cachedTokens = readNumber(o, "cachedTokens");
			}
			return usage;
		}
		case "done":
			return { type, provider, reason: readFinishReason(o) };
		case "error":
			return {
				type,
				provider,
				message: readString(o, "message"),
				retryable: readBoolean(o, "retryable"),
			};
		case "ping":
			return { type, provider };
	}
}
