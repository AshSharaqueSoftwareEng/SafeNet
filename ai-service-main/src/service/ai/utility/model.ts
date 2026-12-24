import { ChatOpenAI } from "@langchain/openai";
import { tools, guestTools } from "./tools";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("Missing API_KEY in env");
}

export const model = new ChatOpenAI({
  temperature: 0,
  modelName: "gpt-4o-mini",
  apiKey: API_KEY.trim(),
  streaming: true,
  timeout: 120000,
});

export const modelWithTools = model.bindTools(tools);

// Restricted toolset for guests (not signed in as a student): platform info +
// pricing only. Binding a separate model means guests literally cannot trigger
// cybersecurity tools.
export const modelWithGuestTools = model.bindTools(guestTools);
