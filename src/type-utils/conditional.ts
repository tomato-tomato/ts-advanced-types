// §2 条件类型与 infer：把返回值“拆”出来
//
// 待写：
//   FirstArg       —— 取函数类型的第一个参数类型
//   ElementType    —— 取数组类型的元素类型（要同时接受只读数组）
//   UnwrapPromise  —— 解一层 Promise；不是 Promise 就原样返回
export type FirstArg<F> = F extends (first: infer A, ...rest: any[]) => unknown
	? A
	: never;

export type ElementType<T> = T extends readonly (infer E)[] ? E : never;

export type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;
