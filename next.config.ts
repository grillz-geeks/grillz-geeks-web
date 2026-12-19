import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Headers de segurança básicos (achado SEC-002 do QA). Não incluímos
  // Content-Security-Policy aqui de propósito: o widget do Google
  // Tradutor (Área do cliente/Admin → Account → Language) injeta
  // scripts e um iframe de vários domínios do Google dinamicamente, e um
  // CSP malfeito quebraria essa funcionalidade de forma silenciosa. Uma
  // CSP própria pro Google Tradutor pode ser feita depois, testada a
  // fundo antes de ir pro ar.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
