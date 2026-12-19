import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Serve the Codex site preview for public marketing routes. Account and
  // platform routes continue through the existing Next.js application.
  async rewrites() {
    const publicPaths = [
      "/", "/works", "/about", "/academy", "/academy/courses",
      "/academy/courses/ultimate-cad-grillz", "/academy/testimonials",
      "/academy/enroll", "/contact", "/faq", "/design-your-grillz",
      "/design-your-clients-grillz", "/services/b2b", "/services/b2c",
      "/services/b2b/cad", "/services/b2b/cases",
      "/services/b2b/contact", "/services/b2b/how-it-works",
      "/works/:slug",
    ];
    return {
      beforeFiles: ["", "/en", "/pt"].flatMap((locale) =>
        publicPaths.map((path) => ({
          source: `${locale}${path === "/" ? "" : path}` || "/",
          destination: "/codex-site.html",
        })),
      ),
    };
  },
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
