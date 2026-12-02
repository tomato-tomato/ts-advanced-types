// 需要修改键集才会使用 as
export type PickByValue<T, V> = {
	[K in keyof T as T[K] extends V ? K : never]: T[K];
};

export type DeepPartial<T> = {
	[K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type Mutable<T> = {
	-readonly [K in keyof T]: T[K];
};
