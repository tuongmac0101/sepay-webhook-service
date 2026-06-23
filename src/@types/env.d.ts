/// <reference types="node" />

declare namespace NodeJS {
  interface ProcessEnv {
    // Swagger Config
    SWAGGER_TITLE: string;
    SWAGGER_DESCRIPTION: string;
    SWAGGER_VERSION: string;

    // JWT Config
    JWT_SECRET?: string;
    JWT_EXPIRY?: string;
    JWT_REFRESH_TOKEN_SECRET?: string;
    JWT_REFRESH_TOKEN_EXPIRY?: string;

    // Authorize
    API_KEY_SEPAY?: string;

    // Webhook
    SEPAY_WEBHOOK_TOKEN?: string;

    // Telegram
    TELEGRAM_BOT_TOKEN?: string;
    TELEGRAM_CHAT_ID?: string;

    // Server
    PORT?: string;
  }
}
