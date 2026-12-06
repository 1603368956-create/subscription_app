import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"
import { createRecognizeMiddleware } from "./server/recognize"
import { createChatMiddleware } from "./server/chat"
import { createAgreementMiddleware } from "./server/agreement"
import { createCancelGuideMiddleware } from "./server/cancel-guide"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const zhipuKey = env.ZHIPU_API_KEY || ''
  const visionModel = env.ZHIPU_MODEL || 'glm-4v-flash'
  const textModel = env.CHAT_SUMMARY_MODEL || 'glm-4-flash'
  const chatConfig = {
    zhihuSecret: env.ZHIHU_ACCESS_SECRET || '',
    zhipuKey,
    summaryModel: textModel,
  }
  return {
    base: './',
    server: {
      host: '0.0.0.0',
      port: Number(process.env.PORT) || 3000,
      allowedHosts: true,
    },
    preview: {
      host: '0.0.0.0',
      port: Number(process.env.PORT) || 3000,
      allowedHosts: true,
    },
    plugins: [
      react(),
      {
        name: 'subscription-apis',
        configureServer(server) {
          server.middlewares.use(createRecognizeMiddleware(zhipuKey, visionModel))
          server.middlewares.use(createAgreementMiddleware({ apiKey: zhipuKey, visionModel, textModel }))
          server.middlewares.use(createChatMiddleware(chatConfig))
          server.middlewares.use(createCancelGuideMiddleware(chatConfig))
        },
        configurePreviewServer(server) {
          server.middlewares.use(createRecognizeMiddleware(zhipuKey, visionModel))
          server.middlewares.use(createAgreementMiddleware({ apiKey: zhipuKey, visionModel, textModel }))
          server.middlewares.use(createChatMiddleware(chatConfig))
          server.middlewares.use(createCancelGuideMiddleware(chatConfig))
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
