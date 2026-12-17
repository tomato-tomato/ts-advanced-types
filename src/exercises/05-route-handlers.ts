//  /users/:id/posts/:postId

type RouteParams<R extends string> =
	R extends `${string}:${infer Param}/${infer Rest}`
		? { [K in Param]: string } & RouteParams<`/${Rest}`>
		: R extends `${string}:${infer Param}`
			? { [K in Param]: string }
			: {};

type RouteHandlers<R extends string> = {
	[P in R]: (params: RouteParams<P>) => void;
};
