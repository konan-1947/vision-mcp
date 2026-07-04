export interface ValidatedImage {
  buffer: Buffer;
  mimeType: string;
  extension: string;
  sizeBytes: number;
}

export interface VisionCallOptions {
  systemPrompt: string;
  userText: string;
  image: ValidatedImage;
  maxTokens?: number;
}

export interface ToolTextResult {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: true;
}

export function textResult(text: string): ToolTextResult {
  return { content: [{ type: "text", text }] };
}

export function errorResult(text: string): ToolTextResult {
  return { content: [{ type: "text", text }], isError: true };
}
