import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { HtmlLangSync } from "@/components/html-lang-sync";
import { ChromeGate } from "@/components/site/chrome-gate";
import { SiteReveal } from "@/components/site/site-reveal";
import { routing } from "@/i18n/routing";
import "./site.css";

export const metadata: Metadata = {
  title: "Grillz Geeks",
  description: "Grillz Geeks",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <NextIntlClientProvider>
      <HtmlLangSync />
      <SiteReveal />
      <div className="site-shell flex min-h-full flex-col">
        <ChromeGate>{children}</ChromeGate>
      </div>
    </NextIntlClientProvider>
  );
}
