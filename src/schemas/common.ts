import { z } from "zod";

export const imagePathField = z
  .string()
  .min(1)
  .describe(
    "Path to the image file (absolute, or relative to the server's working directory)."
  );
