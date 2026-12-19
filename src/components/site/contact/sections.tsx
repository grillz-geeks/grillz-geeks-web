"use client";

import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { SiteCta } from "@/components/site/site-cta";
import { submitContactProposal } from "@/lib/orders/public-leads";

const ABOUT_KEYS = ["wholesale", "retail", "academy", "other"] as const;
const TEETH_KEYS = [
  "under120",
  "r120to149",
  "r150to249",
  "r250to349",
  "r350to499",
  "r500plus",
  "notSure",
] as const;
const FREQUENCY_KEYS = ["weekly", "biweekly"] as const;
const DELIVERABLE_KEYS = ["cad", "renders", "stoneMap", "notSure"] as const;
const STYLE_KEYS = [
  "plainOpenFace",
  "barsGapFillers",
  "letteringLogos",
  "icedOut",
  "bezelsSettings",
  "inlays",
  "sculpture3d",
  "mosaicFancyGems",
] as const;
const CAPTURE_KEYS = ["intraoralScan", "scannedMolds"] as const;
const DESIGN_TODAY_KEYS = [
  "inHouse",
  "freelancer",
  "anotherStudio",
  "byHand",
  "justStarting",
] as const;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="contact-field-label flex flex-col gap-2 text-sm font-semibold text-(--site-navy)">
      <span>{label}</span>
      {children}
    </label>
  );
}

const FIELD_CLASS =
  "site-field rounded-xl border border-(--site-border) bg-white px-4 py-3 text-sm font-normal text-(--site-navy) outline-none";

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input placeholder=" " {...props} className={FIELD_CLASS} />;
}

function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={FIELD_CLASS} />;
}

function Pill({
  name,
  value,
  type = "radio",
  children,
}: {
  name: string;
  value: string;
  type?: "radio" | "checkbox";
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-full border border-(--site-border) bg-white px-4 py-2 text-xs font-semibold text-(--site-navy) uppercase has-checked:border-(--site-navy) has-checked:bg-(--site-navy) has-checked:text-white">
      <input type={type} name={name} value={value} className="sr-only" />
      {children}
    </label>
  );
}

export function Hero() {
  const t = useTranslations("ContactPage.hero");

  return (
    <section className="contact-hero-dec16" data-reveal-hero>
      <div className="contact-hero-layout">
        <p className="contact-kicker">[ Contact / Grillz Geeks ]</p>
        <h1
          className="fd"
        >
          {t("line1")}
        </h1>
        <p className="fd contact-hero-intro" style={{ transitionDelay: "100ms" }}>
          {t("intro")}
        </p>

      </div>
    </section>
  );
}

export function ProposalForm() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<"success" | "error" | "upload" | null>(null);
  const [reason, setReason] = useState<(typeof ABOUT_KEYS)[number]>("wholesale");
  const tHero = useTranslations("ContactPage.hero");
  const tAbout = useTranslations("ContactPage.about");
  const tAboutYou = useTranslations("ContactPage.aboutYou");
  const tVolume = useTranslations("ContactPage.volume");
  const tWork = useTranslations("ContactPage.work");
  const tMessage = useTranslations("ContactPage.message");

  return (
    <section className="contact-body-dec16">
      <form className="contact-form-layout" onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setPending(true);
        setResult(null);
        try {
          const response = await submitContactProposal(new FormData(form));
          setResult(response.ok ? "success" : response.error === "upload" ? "upload" : "error");
          if (response.ok) { form.reset(); setReason("wholesale"); }
        } catch {
          setResult("error");
        } finally {
          setPending(false);
        }
      }}>
        <aside className="contact-aside-dec16"><div className="fd flex flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
            {tAbout("sectionLabel")}
          </p>
          <div className="contact-reasons-dec16">
            {ABOUT_KEYS.map((key) => (
              <label
                key={key}
                className="flex cursor-pointer flex-col gap-1 rounded-2xl border border-(--site-border) bg-white p-5 has-checked:border-(--site-navy)"
              >
                <span className="flex items-center gap-2 font-bold text-(--site-navy)">
                  <input type="radio" name="about" value={key} checked={reason === key} onChange={() => setReason(key)} className="accent-(--site-navy)" />
                  {tAbout(`options.${key}.title`)}
                </span>
                <span className="text-sm text-(--site-text-secondary)">
                  {tAbout(`options.${key}.description`)}
                </span>
              </label>
            ))}
          </div>
        </div><div className="contact-channel-dec16"><span>{tHero("salesTeamLabel")}</span><a href={`mailto:${tHero("salesTeamEmail")}`}>{tHero("salesTeamEmail")}</a><small>{tHero("salesTeamReply")}</small></div></aside>
        <div className="contact-fields-dec16">

        <div className="fd flex flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
            {tAboutYou("sectionLabel")}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={tAboutYou("name")}>
              <TextInput name="name" required />
            </Field>
            <Field label={tAboutYou("email")}>
              <TextInput name="email" type="email" required />
            </Field>
            <Field label={tAboutYou("company")}>
              <TextInput name="company" />
            </Field>
            <Field label={`${tAboutYou("whatsapp")} (${tAboutYou("optional")})`}>
              <TextInput name="whatsapp" />
            </Field>
            <Field label={`${tAboutYou("website")} (${tAboutYou("optional")})`}>
              <TextInput name="website" />
            </Field>
          </div>
        </div>

        {reason === "wholesale" && <div className="fd flex flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
            {tVolume("sectionLabel")}
          </p>
          <p className="text-sm text-(--site-text-secondary)">{tVolume("teethQuestion")}</p>
          <div className="flex flex-wrap gap-2">
            {TEETH_KEYS.map((key) => (
              <Pill key={key} name="teeth" value={key}>
                {tVolume(`teethOptions.${key}`)}
              </Pill>
            ))}
          </div>
          <p className="text-sm text-(--site-text-secondary)">{tVolume("frequencyQuestion")}</p>
          <div className="flex flex-wrap gap-2">
            {FREQUENCY_KEYS.map((key) => (
              <Pill key={key} name="frequency" value={key}>
                {tVolume(`frequencyOptions.${key}`)}
              </Pill>
            ))}
          </div>
        </div>}

        {reason === "wholesale" && <div className="fd flex flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
            {tWork("sectionLabel")}
          </p>
          <p className="text-sm text-(--site-text-secondary)">{tWork("deliverablesQuestion")}</p>
          <div className="flex flex-wrap gap-2">
            {DELIVERABLE_KEYS.map((key) => (
              <Pill key={key} name="deliverables" value={key} type="checkbox">
                {tWork(`deliverablesOptions.${key}`)}
              </Pill>
            ))}
          </div>

          <p className="text-sm text-(--site-text-secondary)">
            {tWork("stylesQuestion")} ({tAboutYou("optional")})
          </p>
          <div className="flex flex-wrap gap-2">
            {STYLE_KEYS.map((key) => (
              <Pill key={key} name="styles" value={key} type="checkbox">
                {tWork(`stylesOptions.${key}`)}
              </Pill>
            ))}
          </div>

          <p className="text-sm text-(--site-text-secondary)">
            {tWork("captureQuestion")} ({tAboutYou("optional")})
          </p>
          <div className="flex flex-wrap gap-2">
            {CAPTURE_KEYS.map((key) => (
              <Pill key={key} name="capture" value={key} type="checkbox">
                {tWork(`captureOptions.${key}`)}
              </Pill>
            ))}
          </div>

          <p className="text-sm text-(--site-text-secondary)">
            {tWork("designTodayQuestion")} ({tAboutYou("optional")})
          </p>
          <div className="flex flex-wrap gap-2">
            {DESIGN_TODAY_KEYS.map((key) => (
              <Pill key={key} name="designToday" value={key} type="checkbox">
                {tWork(`designTodayOptions.${key}`)}
              </Pill>
            ))}
          </div>
        </div>}

        <div className="fd flex flex-col gap-5">
          <p className="text-xs font-semibold tracking-[0.3em] text-(--site-text-secondary) uppercase">
            {tMessage("sectionLabel")}
          </p>
          <Field label={`${tMessage("label")} (${tAboutYou("optional")})`}>
            <TextArea
              name="message"
              maxLength={1200}
              rows={4}
              placeholder={tMessage("helper")}
            />
          </Field>

          <Field label={`${tMessage("uploadLabel")} (${tAboutYou("optional")})`}>
            <input
              type="file"
              name="orderList"
              multiple
              accept="image/png,image/jpeg,image/webp,application/pdf"
              className="site-field rounded-xl border border-dashed border-(--site-border) bg-white px-4 py-3 text-sm text-(--site-text-secondary) file:mr-3 file:rounded-full file:border-0 file:bg-(--site-navy) file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <span className="text-xs text-(--site-text-secondary)">{tMessage("uploadHelper")}</span>
          </Field>

          <label className="flex items-start gap-2 text-sm text-(--site-text-secondary)">
            <input type="checkbox" name="agreement" required className="mt-0.5 accent-(--site-navy)" />
            {tMessage("agreement")}
          </label>

          <SiteCta type="submit" variant="secondary" size="lg" className="mt-2" disabled={pending}>
            {tMessage(reason === "wholesale" ? "submit" : reason === "academy" ? "submitAcademy" : "submitGeneral")}
          </SiteCta>
          {result && <p role="status" className="text-sm text-(--site-navy)">{result === "success" ? tMessage("sendSuccess") : result === "upload" ? tMessage("sendUploadError") : tMessage("sendError")}</p>}
        </div>
        </div>
      </form>
    </section>
  );
}
