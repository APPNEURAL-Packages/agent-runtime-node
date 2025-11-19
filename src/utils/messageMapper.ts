import { Message, Role } from "@appneural/agent-core";

export interface ProviderMessage {
	role: string;
	content: string;
	name?: string;
}

export function toProviderMessages(messages: Message[]): ProviderMessage[] {
	return messages.map((msg) => {
		const mapped: ProviderMessage = {
			role: msg.role,
			content: msg.content,
		};
		if (msg.role === "tool" && msg.name) {
			mapped.name = msg.name;
		}
		return mapped;
	});
}
