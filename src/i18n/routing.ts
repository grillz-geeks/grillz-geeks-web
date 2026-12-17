import { defineRouting } from "next-intl/routing";

/**
 * Idiomas do site.
 *
 * - "en" (inglês) é o idioma padrão: aparece na URL sem prefixo
 *   (ex: grillzgeeks.com/services).
 * - "pt" (português) é o idioma alternativo: aparece com prefixo
 *   (ex: grillzgeeks.com/pt/services).
 *
 * localeDetection: false — sem isso, o next-intl detectava o idioma do
 * navegador (Accept-Language) e mandava quem tem o Chrome em português
 * direto pra /pt, mesmo entrando pela primeira vez em "/". O idioma
 * inicial tem que ser sempre inglês; só muda pra português se a pessoa
 * clicar em "PT".
 */
export const routing = defineRouting({
  locales: ["en", "pt"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
});
