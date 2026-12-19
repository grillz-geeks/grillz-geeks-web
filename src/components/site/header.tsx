"use client";

import { useState } from "react";
import { ArrowUpRight, List, X } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { LocalePicker } from "@/components/site/locale-picker";
import { SiteCta } from "@/components/site/site-cta";

const NAV_ITEMS = [
  { href: "/custom-grillz", key: "orderGrillz" },
  { href: "/academy", key: "academy" },
  { href: "/works", key: "works" },
  { href: "/about", key: "about" },
] as const;

export function SiteHeader() {
  const t = useTranslations("Common.header");
  const tFooter = useTranslations("Common.footer");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-40 border-b border-white/10 bg-(--site-blueprint)/95 text-white backdrop-blur">
      <div className="site-header-inner mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src="/brand/logo-mark.svg"
            alt="Grillz Geeks"
            width={64}
            height={64}
            className="site-header-logo-default h-11 w-11 lg:h-16 lg:w-16"
          />
          <Image
            src="/brand/site/academy-stickers/logoBlue.svg"
            alt=""
            aria-hidden="true"
            width={64}
            height={64}
            className="site-header-logo-light hidden h-11 w-11 lg:h-16 lg:w-16"
          />
        </Link>

        <nav className="site-header-nav hidden items-center gap-8 text-sm font-medium tracking-wide text-white/90 lg:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-1 transition-colors hover:text-(--site-yellow)"
            >
              {t(item.key)}
              <span className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-(--site-yellow) transition-transform duration-300 ease-out group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LocalePicker />
          <SiteCta href="/login" variant="outline-light" size="sm">
            {t("account")}
            <ArrowUpRight className="size-4" />
          </SiteCta>
          <button
            type="button"
            aria-label={t("menu")}
            aria-expanded={menuOpen}
            aria-controls="site-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full border border-white/30 p-2 text-white lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <List className="size-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="site-mobile-navigation" aria-label={t("menu")} className="site-mobile-navigation lg:hidden">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {t(item.key)}
            </Link>
          ))}
          <Link href="/contact" onClick={() => setMenuOpen(false)}>{tFooter("contact")}</Link>
        </nav>
      )}
    </header>
  );
}
