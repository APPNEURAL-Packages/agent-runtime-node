import OpenAI from "openai";
import {
	ReasoningModel,
	Message,
	ToolCall,
	ToolDefinition,
} from "@appneural/agent-core";
import { RuntimeConfig } from "../config/runtimeConfig.js";
import { toProviderMessages } from "../utils/messageMapper.js";

export class OpenAiReasoningModel implements ReasoningModel {
	private client: OpenAI;
	private config: RuntimeConfig;

	constructor(config: RuntimeConfig) {
		this.config = config;
		this.client = new OpenAI({
			apiKey: config.apiKey || process.env.OPENAI_API_KEY,
			baseURL: config.baseUrl,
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
			const mappedMessages = toProviderMessages(input.messages);
			const tools = input.tools || [];
			const mappedTools = tools.map((tool) => ({
				type: "function",
				function: {
					name: tool.name,
					description: tool.description,
					parameters: tool.schema || { type: "object", properties: {} },
				},
			}));

			const response = await this.client.chat.completions.create({
				model: this.config.model,
				messages: mappedMessages,
				tools: tools.length ? mappedTools : undefined,
				tool_choice: tools.length ? "auto" : undefined,
			});

			const msg = response.choices[0]?.message;
			const messagesToAppend: Message[] = [
				{
					role: "assistant",
					content: msg?.content || "",
				},
			];

			if (msg?.tool_calls && msg.tool_calls.length > 0) {
				const call = msg.tool_calls[0];
				let args: any = call.function.arguments;
				if (typeof args === "string") {
					try {
						args = JSON.parse(args);
					} catch {}
				}
				return {
					messagesToAppend,
					toolCall: {
						toolName: call.function.name,
						args,
					},
					done: false,
				};
			}

			return {
				messagesToAppend,
				toolCall: undefined,
				done: true,
			};
		} catch (err: any) {
			throw new Error(
				`[OpenAiReasoningModel] Error: ${err?.message || err}`
			);
		}
	}
}
