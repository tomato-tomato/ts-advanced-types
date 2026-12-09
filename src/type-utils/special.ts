export type IsAny<T> = 0 extends 1 & T ? true : false;

export type IsNever<T> = [T] extends [never] ? true : false;

export type IsUnknown<T> =
	IsAny<T> extends true ? false : unknown extends T ? true : false;
