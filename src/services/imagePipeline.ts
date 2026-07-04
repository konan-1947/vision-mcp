import { validateAndReadImage, ImageValidationError } from "./fileValidator.js";
import { runVisionPrompt } from "./groqClient.js";
import { errorResult, textResult, type ToolTextResult } from "../types.js";

export async function runImageTool(params: {
  imagePath: string;
  systemPrompt: string;
  buildUserText: () => string;
  maxTokens?: number;
}): Promise<ToolTextResult> {
  try {
    const image = await validateAndReadImage(params.imagePath);
    const text = await runVisionPrompt({
      systemPrompt: params.systemPrompt,
      userText: params.buildUserText(),
      image,
      maxTokens: params.maxTokens,
    });
    return textResult(text);
  } catch (err) {
    if (err instanceof ImageValidationError) {
      return errorResult(`${err.code}: ${err.message}`);
    }
    if (err instanceof Error) {
      return errorResult(err.message);
    }
    return errorResult("Unexpected error processing image.");
  }
}
