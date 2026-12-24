import "dotenv/config";

export const CONFIG = {
  SAFE_BROWSING_API_KEY: process.env.SAFE_BROWSING_API_KEY!,
  VIRUSTOTAL_API_KEY: process.env.VIRUSTOTAL_API_KEY!,
  SERVER_URL: process.env.SERVER_URL!,
} as const;

if (!CONFIG.SAFE_BROWSING_API_KEY) {
  throw new Error("SAFE_BROWSING_API_KEY is not set");
}
if (!CONFIG.VIRUSTOTAL_API_KEY) {
  throw new Error("VIRUSTOTAL_API_KEY is not set");
}
if (!CONFIG.SERVER_URL) {
  throw new Error("SERVER_URL is not set");
}
