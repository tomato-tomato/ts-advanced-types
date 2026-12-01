import { pick } from "./type-utils/generics.js";

const chunk = {
	id: "chatcmpl-1",
	object: "chat.completion.chunk",
	text: "Hel",
};
console.log(pick(chunk, ["id", "text"]));
