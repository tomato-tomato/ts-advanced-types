import type { DeepSeekChunk, Provider } from "../types/wire.js";
import type { FinishReason, StreamEvent } from "../types/stream-event.js";
import type { Normalizer } from "./normalize.js";

// 结束原因不认识时一律归到 error：宁可让上层看到“出错了”，也不要当正常结束。
function mapFinish(reason: string): FinishReason {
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

export function deepseekNormalizer(): Normalizer<DeepSeekChunk> {
	let started = false;
	const provider: Provider = "deepseek";
	return (chunk) => {
		const out: StreamEvent[] = [];
		if (!started) {
			started = true;
			out.push({ type: "start", provider, model: chunk.model, id: chunk.id });
		}
		if (chunk.usage) {
			out.push({
				type: "usage",
				provider,
				inputTokens: chunk.usage.prompt_tokens,
				outputTokens: chunk.usage.completion_tokens,
				cachedTokens: chunk.usage.prompt_cache_hit_tokens,
			});
		}
		for (const choice of chunk.choices) {
			if (choice.delta.reasoning_content) {
				out.push({
					type: "reasoning",
					provider,
					text: choice.delta.reasoning_content,
				});
			}
			if (choice.delta.content) {
				out.push({ type: "text", provider, text: choice.delta.content });
			}
			if (choice.finish_reason) {
				out.push({
					type: "done",
					provider,
					reason: mapFinish(choice.finish_reason),
				});
			}
		}
		return out;
	};
}
