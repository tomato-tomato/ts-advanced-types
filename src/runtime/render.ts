import { assertNever } from "../types/ui-event.js";
import type { StreamEvent } from "../types/stream-event.js";

// 消费者只认 StreamEvent。九种事件一个 switch，漏一个就编译失败。
export function render(evt: StreamEvent): string {
	switch (evt.type) {
		case "start":
			return `▶ ${evt.provider} ${evt.model} (${evt.id})`;
		case "text":
			return `  text  ${JSON.stringify(evt.text)}`;
		case "reasoning":
			return `  think ${JSON.stringify(evt.text)}`;
		case "toolCall":
			return `  call  #${evt.index} ${evt.name} (${evt.id})`;
		case "toolArgs":
			return `  args  #${evt.index} ${JSON.stringify(evt.delta)}`;
		case "usage":
			return `  usage in=${evt.inputTokens} out=${evt.outputTokens}`;
		case "done":
			return `  done  ${evt.reason}`;
		case "error":
			return `  error ${evt.message} (retryable=${evt.retryable})`;
		case "ping":
			return "  ping";
		default:
			return assertNever(evt);
	}
}
