"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Session } from "@/lib/core/auth/types";
import { clearStoredAuth } from "@/lib/api/session";
import { Button } from "@/components/ui/button";
import { AiChatbot } from "@/components/domain/ai-chatbot";

type NavItem = {
  href: string;
  label: string;
  icon: string;
  roles?: Session["role"][];
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Operational",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "⊞" },
      { href: "/patients", label: "Patients", icon: "👤" },
      { href: "/specimens", label: "Specimens", icon: "🧪" },
      { href: "/orders", label: "Orders", icon: "📋" },
      { href: "/results", label: "Results", icon: "📊" },
      { href: "/reports", label: "Reports", icon: "📄" },
      { href: "/patient-portal", label: "Patient Portal", icon: "🏥" },
    ],
  },
  {
    title: "Quality & Workflow",
    items: [
      { href: "/qc", label: "QC Dashboard", icon: "✓" },
      { href: "/alerts", label: "Alerts", icon: "🔔" },
      { href: "/workflows", label: "Workflows", icon: "⚡" },
      { href: "/batches", label: "Batches", icon: "📦" },
      { href: "/temperature", label: "Temperature", icon: "🌡" },
      { href: "/maintenance", label: "Maintenance", icon: "🔧" },
    ],
  },
  {
    title: "Operations",
    items: [
      { href: "/inventory", label: "Inventory", icon: "📦" },
      { href: "/billing", label: "Billing", icon: "💳" },
      { href: "/sites", label: "Sites", icon: "🏢" },
      { href: "/integration", label: "Integration", icon: "🔗" },
      { href: "/instruments", label: "Instruments", icon: "⚙" },
      { href: "/analytics", label: "Analytics", icon: "📈" },
      { href: "/documents", label: "Documents", icon: "📁" },
    ],
  },
  {
    title: "AI & Intelligence",
    items: [
      { href: "/ai/anomalies", label: "Result Verification", icon: "🔬" },
      { href: "/ai/predictions", label: "Predictive Analytics", icon: "📉" },
      { href: "/ai/narratives", label: "Report Narratives", icon: "📝" },
    ],
  },
  {
    title: "Admin",
    items: [
      { href: "/users", label: "Users", icon: "👥", roles: ["lab_admin", "compliance_officer"] },
      { href: "/audit", label: "Audit", icon: "🔍", roles: ["lab_admin", "compliance_officer", "pathologist"] },
      { href: "/compliance", label: "Compliance", icon: "🛡", roles: ["lab_admin", "compliance_officer"] },
      { href: "/settings", label: "Settings", icon: "⚙" },
    ],
  },
];

function getPageTitle(pathname: string): string {
  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
        return item.label;
      }
    }
  }
  return "Dashboard";
}

function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href?: string }[] = [{ label: "Home", href: "/dashboard" }];
  let path = "";
  for (const seg of segments) {
    path += `/${seg}`;
    const label = seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " ");
    crumbs.push({ label, href: path });
  }
  return crumbs;
}

export function AppShell({ session, children }: { session: Session; children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.roles || item.roles.includes(session.role)),
  })).filter((section) => section.items.length > 0);

  const pageTitle = getPageTitle(pathname);
  const breadcrumbs = getBreadcrumbs(pathname);

  const logout = () => {
    clearStoredAuth();
    window.location.assign("/login");
  };

  const initials = session.email
    .split("@")[0]
    .split(/[._-]/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");

  const sidebarContent = (
    <>
      <div className="flex items-center gap-3 px-5 pt-6 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-white text-sm font-bold shadow-[var(--shadow-sm)]">
          S
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-bold text-[var(--foreground)] tracking-tight">SmartLab Pro</h1>
          <p className="truncate text-[11px] text-[var(--color-muted)]">Laboratory System</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {sections.map((section) => (
          <div key={section.title} className="mt-5 first:mt-2">
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted-foreground)]">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-[13px] font-medium transition-all duration-[var(--transition-fast)] ${
                      active
                        ? "bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]"
                        : "text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <span className={`text-sm ${active ? "opacity-100" : "opacity-70"}`}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[var(--color-border)] px-4 py-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[var(--foreground)]">{session.email}</p>
            <p className="text-[10px] text-[var(--color-muted)]">{session.role.replace(/_/g, " ")}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" className="w-full" onClick={logout}>
          Sign out
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[var(--sidebar-width)] flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-transform duration-[var(--transition-slow)] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      <div className="lg:pl-[var(--sidebar-width)]">
        <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-surface-glass)] backdrop-blur-xl">
          <div className="flex h-[var(--header-height)] items-center gap-4 px-4 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--foreground)] lg:hidden"
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <div className="flex-1 min-w-0">
              <nav className="hidden items-center gap-1.5 text-[13px] text-[var(--color-muted)] sm:flex">
                {breadcrumbs.map((crumb, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && <span className="text-[var(--color-muted-foreground)]">/</span>}
                    {i === breadcrumbs.length - 1 ? (
                      <span className="font-medium text-[var(--foreground)]">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href ?? "#"} className="hover:text-[var(--foreground)] transition-colors">
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                ))}
              </nav>
              <h2 className="text-lg font-semibold text-[var(--foreground)] sm:hidden">{pageTitle}</h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-1 rounded-[var(--radius-full)] bg-[var(--color-surface-subtle)] px-3 py-1.5 text-xs text-[var(--color-muted)] md:flex">
                <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />
                <span className="ml-1">{session.role.replace(/_/g, " ")}</span>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>

      <AiChatbot />
    </div>
  );
}
