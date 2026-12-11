import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";

/** Campo de busca da topbar (.searchpill, classe literal do artefato). */
export function SearchPill({ placeholder = "Search…" }: { placeholder?: string }) {
  return (
    <label className="searchpill">
      <MagnifyingGlass className="icon size-4 shrink-0" />
      <input placeholder={placeholder} aria-label="Search" />
    </label>
  );
}
