"use client";

import { CaretDown, SignOut } from "@phosphor-icons/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth/actions";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/**
 * Pílula de usuário da topbar: avatar + nome/email, com um menu simples
 * (por enquanto só "Log out" — o painel completo, com troca de visão
 * etc., é uma tarefa separada).
 */
export function UserPill({ name, subtitle }: { name: string; subtitle: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-full border border-(--sidebar-border) bg-white pr-3 pl-1 text-left"
          >
            <Avatar>
              <AvatarFallback className="bg-(--navy) font-mono-platform text-xs text-white">
                {initialsFromName(name)}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold leading-tight text-(--navy-ink)">
                {name}
              </span>
              <span className="block truncate text-[11px] leading-tight text-(--navy-ink)/55">
                {subtitle}
              </span>
            </span>
            <CaretDown className="size-3 shrink-0 text-(--navy-ink)/50" />
          </button>
        }
      />
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => signOut()}>
          <SignOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
