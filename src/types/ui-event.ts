export type EventMap = {
	text: { text: string };
	toolCall: { name: string; args: Record<string, unknown> };
	error: { message: string; retryable: boolean };
	done: { reason: "stop" | "length" | "abort" };
	reasoning: { text: string };
};

export type EventName = keyof EventMap;

type Eventhandlers = {
	[K in EventName as `on${Capitalize<K>}`]: (payload: EventMap[K]) => void;
};

export type UiEvent = {
	[K in EventName]: { type: K } & EventMap[K];
}[EventName];

export function assertNever(x: never): never {
	throw new Error(`未处理的事件：${JSON.stringify(x)}`);
}

export function handle(evt: UiEvent): string {
	switch (evt.type) {
		case "text":
			return evt.text;
		case "toolCall":
			return `${evt.name}(${Object.keys(evt.args).length} 个参数)`;
		case "error":
			return evt.retryable ? `可重试：${evt.message}` : `失败：${evt.message}`;
		case "done":
			return `结束：${evt.reason}`;
		case "reasoning":
			return `原因：${evt.text}`;
		default:
			return assertNever(evt);
	}
}
