"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  Briefcase,
  PieChart,
  MessageSquare,
  Sparkles,
  CreditCard,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Partners", href: "/partners", icon: Users },
  { name: "Deals", href: "/deals", icon: Briefcase },
  { name: "Allocations", href: "/allocations", icon: PieChart },
  { name: "Interactions", href: "/interactions", icon: MessageSquare },
  { name: "Match Suggestions", href: "/match-suggestions", icon: Sparkles },
  { name: "Billing", href: "/billing", icon: CreditCard },
  { name: "Admin", href: "/admin", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-60 bg-background-secondary border-r border-border flex flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-border">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand flex items-center justify-center">
            <span className="text-white font-bold text-sm">LH</span>
          </div>
          <span className="text-lg font-semibold text-foreground">
            LagoonHub
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-brand/10 text-brand"
                      : "text-foreground-muted hover:bg-background-tertiary hover:text-foreground"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer with Theme Toggle */}
      <div className="p-3 border-t border-border">
        <ThemeToggle />
      </div>
    </aside>
  );
}

export default Sidebar;
