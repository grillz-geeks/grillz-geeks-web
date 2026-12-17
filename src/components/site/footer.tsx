import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("Common.footer");

  return (
    <footer className="border-t border-white/10 bg-(--site-blueprint) text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-16 lg:grid-cols-[1.3fr_1fr_1fr] lg:px-10">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Image
              src="/brand/logo-mark.svg"
              alt="Grillz Geeks"
              width={32}
              height={32}
              className="h-8 w-8"
            />
            <span className="font-semibold tracking-wide">GRILLZ GEEKS®</span>
          </div>
          <p className="max-w-xs text-sm text-(--site-slate)">{t("tagline")}</p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold tracking-wide text-(--site-yellow-light)">
            {t("studioHeading")}
          </p>
          <Link href="/contact" className="block text-(--site-slate) hover:text-white">
            {t("forCompanies")}
          </Link>
          <Link href="/custom-grillz" className="block text-(--site-slate) hover:text-white">
            {t("orderGrillz")}
          </Link>
          <Link href="/works" className="block text-(--site-slate) hover:text-white">
            {t("works")}
          </Link>
          <Link href="/about" className="block text-(--site-slate) hover:text-white">
            {t("about")}
          </Link>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold tracking-wide text-(--site-yellow-light)">
            {t("supportHeading")}
          </p>
          <Link href="/contact" className="block text-(--site-slate) hover:text-white">
            {t("contact")}
          </Link>
          <Link href="/faq" className="block text-(--site-slate) hover:text-white">
            {t("partnershipFaq")}
          </Link>
          <div className="pt-2">
            <p className="text-(--site-slate)">{t("businessLabel")}</p>
            <a
              href="mailto:hi@grillzgeeks.com"
              className="text-white hover:text-(--site-yellow)"
            >
              hi@grillzgeeks.com
            </a>
          </div>
          <div className="pt-2">
            <p className="text-(--site-slate)">{t("courseSupportLabel")}</p>
            <a
              href="mailto:academy@grillzgeeks.com"
              className="text-white hover:text-(--site-yellow)"
            >
              academy@grillzgeeks.com
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-6 text-xs text-(--site-slate) sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <p>{t("stayIced")}</p>
        </div>
      </div>
    </footer>
  );
}
