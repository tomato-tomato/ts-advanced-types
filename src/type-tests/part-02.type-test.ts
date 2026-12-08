import type { Equal, Expect } from "../type-utils/assert.js";
import type {
	Mutable,
	DeepPartial,
	PickByValue,
} from "../type-utils/mapped.js";
import type { EventHandlers, PascalCase } from "../type-utils/template.js";
import type { EventMap, UiEvent } from "../types/ui-event.js";
import type { RouteHandlers, RouteParams } from "../type-utils/template.js";
import { assertNever } from "../types/ui-event.js";

type Chunk = {
	id: string;
	text: string;
	meta: { token: number; model: string };
};

type cases = [
	// Partial 就是「全部键 + 可选修饰符」
	Expect<Equal<Partial<Chunk>, { [K in keyof Chunk]?: Chunk[K] }>>,
	// Pick 就是「在指定键上遍历」
	Expect<Equal<Pick<Chunk, "id" | "text">, { [K in "id" | "text"]: Chunk[K] }>>,
	// Omit 就是 Pick + Exclude
	Expect<Equal<Omit<Chunk, "meta">, Pick<Chunk, "id" | "text">>>,
	// Required 是「去掉可选」
	Expect<Equal<Required<{ a?: string }>, { a: string }>>,
	// Readonly 是「加上只读」
	Expect<Equal<Readonly<{ a: string }>, { readonly a: string }>>,

	Expect<Equal<Mutable<{ readonly id: string }>, { id: string }>>,
	Expect<Equal<PickByValue<Chunk, string>, { id: string; text: string }>>,
	Expect<
		Equal<
			DeepPartial<Chunk>,
			{ id?: string; text?: string; meta?: { token?: number; model?: string } }
		>
	>,
	Expect<Equal<DeepPartial<string[]>, (string | undefined)[]>>,

	Expect<Equal<PascalCase<"tool_call">, "ToolCall">>,
	Expect<Equal<PascalCase<"text">, "Text">>,
	Expect<
		Equal<EventHandlers["onToolCall"], (payload: EventMap["toolCall"]) => void>
	>,

	Expect<Equal<RouteParams<"/users/:id">, { id: string }>>,
	Expect<
		Equal<
			RouteParams<"/users/:id/posts/:postId">,
			{ id: string } & { postId: string }
		>
	>,
	Expect<Equal<RouteParams<"/health">, {}>>,
	Expect<
		Equal<
			RouteHandlers<"/users/:id">,
			{ "/users/:id": (params: { id: string }) => void }
		>
	>,
	Expect<
		Equal<
			RouteHandlers<"/users/:id/posts/:postId">,
			{
				"/users/:id/posts/:postId": (
					params: { id: string } & { postId: string },
				) => void;
			}
		>
	>,
];

// NonNullable 是 T & {} ,不分发
type _nn1 = Expect<Equal<NonNullable<unknown>, {}>>;
type _nn2 = Expect<Equal<Exclude<unknown, null | undefined>, unknown>>;

type _u1 = Expect<
	Equal<UiEvent["type"], "text" | "toolCall" | "error" | "done" | "reasoning">
>;
type _u2 = Expect<
	Equal<EventMap["done"]["reason"], "stop" | "length" | "abort">
>;

// 负向：漏掉 done 分支时，default 里的 evt 不是 never
function brokenHandle(evt: UiEvent): string {
	switch (evt.type) {
		case "text":
			return evt.text;
		case "toolCall":
			return evt.name;
		case "error":
			return evt.message;
		default:
			// @ts-expect-error 漏了 done 分支：这里 evt 不是 never
			return assertNever(evt);
	}
}
