import dotenv from "dotenv";
dotenv.config();

interface Config {
  port: number;
  databaseUrl: string;
  JWT_SECRET?: string;
  NODE_ENV?: string;
  CORS_ORIGIN?: string;
  SAFE_BROWSING_API_KEY?: string;
  VIRUSTOTAL_API_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  API_URL?: string;
}

const config: Config = {
  port: Number(process.env.PORT) || 8080,
  databaseUrl: process.env.DATABASE_URL || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  NODE_ENV: process.env.NODE_ENV || "development",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:3000",
  SAFE_BROWSING_API_KEY: process.env.SAFE_BROWSING_API_KEY || "",
  VIRUSTOTAL_API_KEY: process.env.VIRUSTOTAL_API_KEY || "",
  RESEND_API_KEY: process.env.RESEND_API_KEY || "",
  RESEND_FROM: process.env.RESEND_FROM || "SafeNet <onboarding@resend.dev>",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  API_URL: process.env.API_URL || "http://localhost:3001",
};

export default config;