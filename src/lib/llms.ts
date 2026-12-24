import fs from "fs";
import path from "path";
import { replaceSiteUrlPlaceholders } from "./site-url";

function readLlmsFile(name: "llms.txt" | "llms-full.txt") {
  const filePath = path.join(process.cwd(), "src/data/llms", name);
  return replaceSiteUrlPlaceholders(fs.readFileSync(filePath, "utf8"));
}

export function llmsTxt() {
  return readLlmsFile("llms.txt");
}

export function llmsFullTxt() {
  return readLlmsFile("llms-full.txt");
}
