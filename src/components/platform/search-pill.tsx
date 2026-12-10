import { MagnifyingGlass } from "@phosphor-icons/react";

/** Campo de busca em formato de pílula, da topbar da plataforma. */
export function SearchPill({ placeholder = "Search…" }: { placeholder?: string }) {
  return (
    <label className="flex h-9 min-w-56 items-center gap-2 rounded-full border border-(--sidebar-border) bg-white px-3.5 text-sm text-(--navy-ink)">
      <MagnifyingGlass className="size-4 shrink-0 text-(--navy-ink)/50" />
      <input
        placeholder={placeholder}
        aria-label="Search"
        className="w-full bg-transparent placeholder:text-(--navy-ink)/40 focus:outline-none"
      />
    </label>
  );
}
