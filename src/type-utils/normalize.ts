import type {
	AnthropicEvent,
	OllamaChunk,
	OpenAiChunk,
	Provider,
} from "../types/wire.js";
import type { FinishReason, StreamEvent } from "../types/stream-event.js";

// 归一化器：一个流一个实例。它只记一件事——start 有没有发过。
export type Normalizer<C> = (chunk: C) => StreamEvent[];

const OPENAI_FINISH: Record<"stop" | "length" | "tool_calls", FinishReason> = {
	stop: "stop",
	length: "length",
	tool_calls: "toolUse",
};

const ANTHROPIC_STOP: Record<
	"end_turn" | "tool_use" | "max_tokens",
	FinishReason
> = {
	end_turn: "stop",
	tool_use: "toolUse",
	max_tokens: "length",
};

// Ollama 的 load / unload 表示“模型刚加载 / 刚卸载”，不是生成结束。
// 归一化会把它们压成 stop —— 这是有损的，§3 末尾会讲代价。
const OLLAMA_DONE: Record<"stop" | "load" | "unload", FinishReason> = {
	stop: "stop",
	load: "stop",
	unload: "stop",
};

// OpenAI 兼容家族： OpenAI 与 Qwen 兼容模式形状逐字相同，之差 provider 标签
// 把变迁做成参数，就不必抄第二份适配器
export type OpenAiCompatibleProvider = "openai" | "qwen";

export function openAiCompatibleNormalizer(
	provider: OpenAiCompatibleProvider,
): Normalizer<OpenAiChunk> {
	let started = false;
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
			});
		}
		for (const choice of chunk.choices) {
			if (choice.finish_reason) {
				out.push({
					type: "done",
					provider,
					reason: OPENAI_FINISH[choice.finish_reason],
				});
				continue;
			}

			const call = choice.delta.tool_calls?.[0];
			if (call?.id && call?.function?.name) {
				out.push({
					type: "toolCall",
					provider,
					index: call.index,
					id: call.id,
					name: call.function.name,
				});
			} else if (call?.function?.arguments) {
				out.push({
					type: "toolArgs",
					provider,
					index: call.index,
					delta: call.function.arguments,
				});
			}

			if (choice.delta.content) {
				out.push({
					type: "text",
					provider,
					text: choice.delta.content,
				});
			}
		}
		return out;
	};
}

export function openAiNormalizer(): Normalizer<OpenAiChunk> {
	return openAiCompatibleNormalizer("openai");
}

export function anthropicNormalizer(): Normalizer<AnthropicEvent> {
	let stopReason: FinishReason = "stop";
	let inputTokens = 0;
	const provider: Provider = "anthropic";
	return (evt) => {
		switch (evt.type) {
			case "message_start":
				inputTokens = evt.message.usage.input_tokens;
				return [
					{
						type: "start",
						provider,
						model: evt.message.model,
						id: evt.message.id,
					},
				];
			case "content_block_start":
				if (evt.content_block.type === "tool_use") {
					return [
						{
							type: "toolCall",
							provider,
							index: evt.index,
							id: evt.content_block.id,
							name: evt.content_block.name,
						},
					];
				}
				return [];
			case "content_block_delta":
				if (evt.delta.type === "text_delta") {
					return [{ type: "text", provider, text: evt.delta.text }];
				}
				return [
					{
						type: "toolArgs",
						provider,
						index: evt.index,
						delta: evt.delta.partial_json,
					},
				];
			case "message_delta":
				if (evt.delta.stop_reason) {
					stopReason = ANTHROPIC_STOP[evt.delta.stop_reason];
				}
				return [
					{
						type: "usage",
						provider,
						inputTokens,
						outputTokens: evt.usage.output_tokens,
					},
				];
			case "message_stop":
				return [{ type: "done", provider, reason: stopReason }];
			case "ping":
				return [{ type: "ping", provider }];
			case "error":
				return [
					{
						type: "error",
						provider,
						message: evt.error.message,
						retryable: evt.error.type === "overloaded_error",
					},
				];
			case "content_block_stop":
				return [];
		}
	};
}

export function ollamaNormalizer(): Normalizer<OllamaChunk> {
	let started = false;
	const provider: Provider = "ollama";
	return (chunk) => {
		const out: StreamEvent[] = [];
		if (!started) {
			started = true;
			out.push({
				type: "start",
				provider,
				model: chunk.model,
				id: chunk.created_at,
			});
		}
		if (chunk.message.content) {
			out.push({ type: "text", provider, text: chunk.message.content });
		}
		for (const [index, call] of (chunk.message.tool_calls ?? []).entries()) {
			out.push({
				type: "toolCall",
				provider,
				index,
				id: `ollama-${index}`,
				name: call.function.name,
			});
			out.push({
				type: "toolArgs",
				provider,
				index,
				delta: JSON.stringify(call.function.arguments),
			});
		}
		if (chunk.done) {
			if (
				chunk.prompt_eval_count !== undefined &&
				chunk.eval_count !== undefined
			) {
				out.push({
					type: "usage",
					provider,
					inputTokens: chunk.prompt_eval_count,
					outputTokens: chunk.eval_count,
				});
			}
			out.push({
				type: "done",
				provider,
				reason: OLLAMA_DONE[chunk.done_reason ?? "stop"],
			});
		}
		return out;
	};
}
