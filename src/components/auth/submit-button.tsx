import type { ButtonHTMLAttributes } from "react";

export function SubmitButton({
  children,
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      className="w-full rounded-full bg-(--site-navy) px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      {...buttonProps}
    >
      {children}
    </button>
  );
}
