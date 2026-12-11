import type { InputHTMLAttributes } from "react";

export function FormField({
  id,
  label,
  ...inputProps
}: { id: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium text-(--site-navy)">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="w-full rounded-xl border border-(--site-border) bg-white px-4 py-2.5 text-sm text-(--site-navy) placeholder:text-(--site-slate) focus:border-(--site-navy) focus:ring-2 focus:ring-(--site-navy)/15 focus:outline-none"
        {...inputProps}
      />
    </div>
  );
}
