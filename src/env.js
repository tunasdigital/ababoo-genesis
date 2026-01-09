import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const isProd = process.env.NODE_ENV === "production";

export const env = createEnv({
  /**
   * Schema de variáveis SERVER-SIDE.
   * Regra Ababoo:
   * - Em PRODUÇÃO: tudo que é crítico é obrigatório.
   * - Em DEV/TEST: permitimos subir o servidor mesmo sem integrações externas prontas (ex: Discord).
   */
  server: {
    AUTH_SECRET: isProd ? z.string().min(1) : z.string().optional(),

    // ✅ Em PROD: obrigatório (login real)
    // ✅ Em DEV/TEST: opcional (você consegue rodar o app sem configurar Discord ainda)
    AUTH_DISCORD_ID: isProd ? z.string().min(1) : z.string().optional(),
    AUTH_DISCORD_SECRET: isProd ? z.string().min(1) : z.string().optional(),

    // ✅ Em PROD: obrigatório (não existe app sem DB)
    // ✅ Em DEV/TEST: opcional para o Next subir; rotas que usam DB podem falhar em runtime se faltar.
    DATABASE_URL: isProd ? z.string().url() : z.string().url().optional(),

    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },

  /**
   * Schema de variáveis CLIENT-SIDE.
   * Para expor ao client, prefixe com NEXT_PUBLIC_.
   */
  client: {
    // NEXT_PUBLIC_APP_NAME: z.string(),
  },

  /**
   * runtimeEnv precisa mapear manualmente (Next/Edge não permite destructuring do process.env).
   */
  runtimeEnv: {
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_DISCORD_ID: process.env.AUTH_DISCORD_ID,
    AUTH_DISCORD_SECRET: process.env.AUTH_DISCORD_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
  },

  /**
   * Se quiser ignorar validação em casos específicos:
   * SKIP_ENV_VALIDATION=1 npm run dev
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,

  /**
   * Strings vazias viram undefined (evita passar "" e achar que está ok).
   */
  emptyStringAsUndefined: true,
});
