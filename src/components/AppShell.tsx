"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  Compass,
  FileDown,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  TabletSmartphone,
  Wifi,
  WifiOff,
} from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import { ROLE_LABELS } from "@/lib/popia";
import type { UserRole } from "@/types/domain";

const NAV_ITEMS = [
  { href: "/", label: "Executive & EDO KPI", icon: LayoutDashboard },
  { href: "/smmes", label: "SMME Master CRM", icon: Building2 },
  { href: "/incubation", label: "Incubation Engine", icon: Compass },
  { href: "/kiosk", label: "Walk-In Kiosk", icon: TabletSmartphone },
  { href: "/field", label: "Calendar & Field PWA", icon: CalendarDays },
  { href: "/ai-studio", label: "Metered AI Studio", icon: Sparkles },
  { href: "/NCST_Executive_Pitch_And_Implementation_Playbook.pdf", label: "Executive Pitch (PDF)", icon: FileDown, external: true },
  { href: "/NCST_Platform_User_Manual.pdf", label: "User Manual (PDF)", icon: FileText, external: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentUser, switchRole, isOnline, offlineQueue, syncOfflineQueue } = usePlatform();
  const pendingCount = offlineQueue.filter((i) => !i.synced).length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-slate-900 text-white flex flex-col shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 bg-white">
          <div className="h-10 w-44 relative flex items-center">
            <img
              src="/images/ncst-logo.svg"
              alt="Northern Cape SMME Trust"
              className="h-10 w-auto object-contain"
            />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-emerald-900 text-emerald-100">
            MVP
          </span>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            if (item.external) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-emerald-300 hover:bg-slate-800 hover:text-white"
                >
                  <Icon className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item.label}</span>
                </a>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* RBAC Role Switcher & POPIA Status */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/50">
          <div>
            <label
              htmlFor="rbac-role-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1"
            >
              RBAC Simulation Role
            </label>
            <select
              id="rbac-role-select"
              value={currentUser.role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="w-full rounded-md bg-slate-800 border border-slate-700 text-xs text-white px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              {isOnline ? (
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-amber-400" />
              )}
              {isOnline ? "Online Sync Ready" : "Offline Field Mode"}
            </span>
            {pendingCount > 0 && (
              <button
                onClick={() => syncOfflineQueue()}
                className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-semibold text-[11px]"
              >
                Sync ({pendingCount})
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="h-12 w-full bg-black rounded-lg p-1.5 border border-slate-800 flex items-center justify-center">
              <img
                src="/images/kwavuko-logo.png"
                alt="Kwavuko Communications & Marketing Pty Ltd"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="h-7 w-28 bg-white rounded px-1.5 py-0.5 flex items-center">
                <img
                  src="/images/boraine-logo.svg"
                  alt="Boraine Tech (Pty) Ltd"
                  className="h-5 w-auto object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                POPIA Ready
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
              Northern Cape SMME Trust • Synthetic MVP Staging
            </p>
            <p className="text-sm text-slate-600">
              Signed in as <span className="font-semibold text-slate-900">{currentUser.full_name}</span>{" "}
              ({ROLE_LABELS[currentUser.role]})
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
              Stage 1: Supabase + Vercel
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
              Stage 2 Target: AWS af-south-1
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
