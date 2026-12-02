import type { EventMap } from "../types/ui-event.js";

export type PascalCase<S extends string> =
	S extends `${infer Head}_${infer Rest}`
		? `${Capitalize<Head>}${Capitalize<Rest>}`
		: Capitalize<S>;

// 交叉类型筛选用法。
// 该处的 string & K 不能省。keyof T 的类型是 string | number | symbol，
// 而 Capitalize<S extends string> 只接受 string。如果 T 里有数字键，直接写 Capitalize<K> 会报 TS2344: Type 'K' does not satisfy the constraint 'string'
export type Handler<T> = {
	[K in keyof T as `on${PascalCase<string & K>}`]: (payload: T[K]) => void;
};

export type EventHandlers = Handler<EventMap>;

export type RouteParams<R extends string> =
	R extends `${string}:${infer Param}/${infer Rest}`
		? { [K in Param]: string } & RouteParams<`/${Rest}`>
		: R extends `${string}:${infer Param}`
			? { [K in Param]: string }
			: {};

export type RouteHandlers<R extends string> = {
	[P in R]: (params: RouteParams<P>) => void;
};
