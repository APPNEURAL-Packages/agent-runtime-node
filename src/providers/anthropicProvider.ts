import Anthropic from "@anthropic-ai/sdk";
import {
	ReasoningModel,
	Message,
	ToolCall,
	ToolDefinition,
} from "@appneural/agent-core";
import { RuntimeConfig } from "../config/runtimeConfig.js";
import { toProviderMessages } from "../utils/messageMapper.js";

export class AnthropicReasoningModel implements ReasoningModel {
	private client: Anthropic;
	private config: RuntimeConfig;

	constructor(config: RuntimeConfig) {
		this.config = config;
		this.client = new Anthropic({
			apiKey: config.apiKey || process.env.ANTHROPIC_API_KEY,
		});
	}

	async step(input: {
		messages: Message[];
		tools: ToolDefinition[];
		goal: string;
	}): Promise<{
		messagesToAppend: Message[];
		toolCall?: ToolCall;
		done: boolean;
	}> {
		try {
			// Extract first system message, if any
			let system: string | undefined = undefined;
			const rest: Message[] = [];
			for (const msg of input.messages) {
				if (!system && msg.role === "system") {
					system = msg.content;
				} else {
					rest.push(msg);
				}
			}

			// Map messages to Anthropic format
			const mappedMessages = rest.map((msg) => {
				// Only user/assistant/tool roles
				let role: "user" | "assistant" = msg.role === "user" ? "user" : "assistant";
				return {
					role,
					content: [{ type: "text", text: msg.content }],
				};
			});

			const response = await this.client.messages.create({
				model: this.config.model,
				system,
				messages: mappedMessages,
			});

			const text = response.content?.[0]?.text || "";
			const messagesToAppend: Message[] = [
				{
					role: "assistant",
					content: text,
				},
			];

			return {
				messagesToAppend,
				toolCall: undefined,
				done: true,
			};
		} catch (err: any) {
			throw new Error(`[AnthropicReasoningModel] Error: ${err?.message || err}`);
		}
	}
}
