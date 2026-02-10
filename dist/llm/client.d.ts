/**
 * LLM Client - Unified interface for Anthropic and OpenAI APIs
 */
import type { LLMConfig } from "../debate/types.js";
export interface Message {
    role: "user" | "assistant";
    content: string;
}
export interface LLMResponse {
    content: string;
    model: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}
export interface StreamCallback {
    (chunk: string): void;
}
export declare class LLMClient {
    private anthropic?;
    private openai?;
    private config;
    constructor(config: LLMConfig);
    /**
     * Generate a completion
     */
    complete(params: {
        messages: Message[];
        systemPrompt?: string;
        temperature?: number;
        maxTokens?: number;
        streamCallback?: StreamCallback;
    }): Promise<LLMResponse>;
    /**
     * Generate a completion with JSON response
     */
    completeJSON<T>(params: {
        messages: Message[];
        systemPrompt?: string;
        temperature?: number;
        maxTokens?: number;
    }): Promise<T>;
    private completeAnthropic;
    private completeOpenAI;
}
export declare function createLLMClient(config: LLMConfig): LLMClient;
export declare function getDefaultClient(): LLMClient;
export declare function setDefaultClient(client: LLMClient): void;
//# sourceMappingURL=client.d.ts.map