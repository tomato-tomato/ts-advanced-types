type DeepPartial<T> = T extends
	| readonly unknown[]
	| Date
	| ((...args: any) => unknown)
	? T
	: { [K in keyof T]?: DeepPartial<T[K]> };
