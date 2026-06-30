"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const comingSoonItems = ["検索", "設定"];

interface SidebarNavProps {
  username: string;
}

export function SidebarNav({ username }: SidebarNavProps) {
  const pathname = usePathname();

  const navItems = [
    { label: "ホーム", href: "/" },
    { label: "投稿作成", href: "/create" },
    { label: "ランキング", href: "/ranking" },
    { label: "プロフィール", href: `/users/${username}` },
  ];

  return (
    <nav className="space-y-1">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname === item.href
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:bg-accent/50",
          )}
        >
          {item.label}
        </Link>
      ))}
      {comingSoonItems.map((label) => (
        <span
          key={label}
          className="block cursor-not-allowed rounded-md px-3 py-2 text-sm text-muted-foreground/50"
        >
          {label}
          <span className="ml-2 text-xs">(近日公開)</span>
        </span>
      ))}
    </nav>
  );
}
