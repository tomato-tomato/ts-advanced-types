// §4 复刻内置工具类型：Parameters、ReturnType 与 Awaited
//
// 待写：
//   MyParameters  —— 取函数参数列表，形状对齐内置 Parameters
//   MyReturnType  —— 取函数返回值，形状对齐内置 ReturnType
//   MyAwaited     —— 递归解到底（简化版，只认 Promise）

export type MyParameters<T extends (...args: any[]) => unknown> = T extends (
	...args: infer P
) => unknown
	? P
	: never;

export type MyReturnType<T extends (...args: any[]) => unknown> = T extends (
	...args: any[]
) => infer R
	? R
	: any;

export type MyAwaited<T> = T extends Promise<infer U> ? MyAwaited<U> : T;
