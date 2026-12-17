import type { DashScopeChunk, Provider } from "../types/wire.js";
import type { FinishReason, StreamEvent } from "../types/stream-event.js";
import type { Normalizer } from "./normalize.js";

function mapStop(reason: string): FinishReason {
	switch (reason) {
		case "stop":
			return "stop";
		case "length":
			return "length";
		case "tool_calls":
			return "toolUse";
		default:
			return "error";
	}
}

// 原生 DashScope：finish_reason 是字符串，未结束时是 "null"（真值！）。
// 判断结束必须写 !== "null"，不能写 if (finish_reason)。
// 响应块里没有 model，模型名要构造时传进来；id 用 request_id。
export function dashScopeNormalizer(model: string): Normalizer<DashScopeChunk> {
	let start = false;
	const provider: Provider = "qwen-native";
	return (chunk) => {
		const out: StreamEvent[] = [];
		if (!start) {
			start = true;
			out.push({ type: "start", provider, model, id: chunk.request_id });
		}
		for (const choice of chunk.output.choices) {
			if (choice.message.reasoning_content) {
				out.push({
					type: "reasoning",
					provider,
					text: choice.message.reasoning_content,
				});
			}
			if (choice.message.content) {
				out.push({ type: "text", provider, text: choice.message.content });
			}
			if (choice.finish_reason !== "null") {
				const usage: Extract<StreamEvent, { type: "usage" }> = {
					type: "usage",
					provider,
					inputTokens: chunk.usage.input_tokens,
					outputTokens: chunk.usage.output_tokens,
				};
				const cached = chunk.usage.prompt_tokens_details?.cached_tokens;
				if (cached !== undefined) {
					usage.cachedTokens = cached;
				}
				out.push(usage);
				out.push({
					type: "done",
					provider,
					reason: mapStop(choice.finish_reason),
				});
			}
		}
		return out;
	};
}
