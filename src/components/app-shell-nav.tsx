"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Pipeline",
    isActive: (pathname: string) =>
      pathname === "/dashboard" || pathname.startsWith("/deals/"),
  },
  {
    href: "/compare",
    label: "Compare Deals",
    isActive: (pathname: string) => pathname === "/compare",
  },
  {
    href: "/onboarding",
    label: "Investment Thesis",
    isActive: (pathname: string) => pathname === "/onboarding",
  },
  {
    href: "/login",
    label: "Account",
    isActive: (pathname: string) => pathname === "/login",
  },
] as const;

export function AppShellNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2">
      {navItems.map(({ href, label, isActive }) => {
        const active = isActive(pathname);

        return (
          <Button
            key={href}
            asChild
            className={cn(
              "justify-start",
              active && "bg-primary/12 text-primary hover:bg-primary/16 hover:text-primary",
            )}
            variant="ghost"
          >
            <Link aria-current={active ? "page" : undefined} href={href}>
              {label}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}