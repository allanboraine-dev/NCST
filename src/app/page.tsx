"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Globe,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import { ROBODT_STAGES } from "@/types/domain";

export default function ExecutiveDashboardPage() {
  const {
    visibleSmmes,
    tasks,
    usageLedger,
    currentAiSpendZar,
    aiMonthlyCapZar,
    auditLogs,
    updateTaskStatus,
    currentUser,
  } = usePlatform();

  const totalRevenue = visibleSmmes.reduce((s, e) => s + e.monthly_revenue_zar, 0);
  const totalJobs = visibleSmmes.reduce((s, e) => s + e.employees_count, 0);
  const pdiPct = visibleSmmes.length
    ? Math.round((visibleSmmes.filter((s) => s.is_pdi_owned).length / visibleSmmes.length) * 100)
    : 0;
  const womenPct = visibleSmmes.length
    ? Math.round((visibleSmmes.filter((s) => s.is_women_owned).length / visibleSmmes.length) * 100)
    : 0;
  const youthPct = visibleSmmes.length
    ? Math.round((visibleSmmes.filter((s) => s.is_youth_owned).length / visibleSmmes.length) * 100)
    : 0;
  const disabilityCount = visibleSmmes.filter((s) => s.is_disability_owned).length;

  const openTasks = tasks.filter((t) => t.status !== "Completed");
  const atRiskSmmes = visibleSmmes.filter((s) => s.status === "At Risk");
  const aiUtilizationPct = Math.min(100, Math.round((currentAiSpendZar / aiMonthlyCapZar) * 100));

  const sectorBreakdown = ["Manufacturing", "ICT", "Renewable Energy"].map((sector) => ({
    sector,
    count: visibleSmmes.filter((s) => s.sector === sector).length,
  }));

  return (
    <div className="space-y-6">
      {/* Solution Provider Commercial Hero Banner — Kwavuko Communications & Marketing (Pty) Ltd */}
      <div className="rounded-xl bg-slate-900 text-white border border-slate-800 shadow-sm overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#e91e8c] via-[#00bcd4] to-emerald-500" />
        <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="h-20 sm:h-24 w-64 sm:w-72 bg-black rounded-xl p-2 border border-slate-700/80 shadow-inner flex items-center justify-center shrink-0">
              <img
                src="/images/kwavuko-logo.png"
                alt="Kwavuko Communications & Marketing Pty Ltd"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#00bcd4]">
                Prepared &amp; Presented By • Commercial Solution Partner
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide">
                Kwavuko Communications &amp; Marketing (Pty) Ltd
              </h2>
              <p className="text-xs sm:text-sm italic text-slate-300 mt-0.5">
                &ldquo;Bolstering The Knowledge And Information Revolution&rdquo;
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#e91e8c] shrink-0" />
              074 490 4927 | 076 318 1023
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#e91e8c] shrink-0" />
              hello@kwavuko.co.za
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-[#00bcd4] shrink-0" />
              www.kwavuko.co.za
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#00bcd4] shrink-0" />
              182 Du Toitspan Road, Kimberley, 8300 (7Q2G+JH)
            </span>
          </div>
        </div>
      </div>

      {/* Top Hero Banner with Bounded Facility Media Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold mb-3">
              <TrendingUp className="h-3.5 w-3.5" />
              Scaling 22 Incubated SMMEs → 5,000+ Northern Cape Enterprises
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              NCST Executive &amp; EDO Operations Command
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Real-time portfolio health across Kimberley Hub A, Kimberley Hub B, and Rural Field
              Outreach. Strict tenant &amp; SMME RLS isolation active for{" "}
              <span className="font-semibold text-slate-900">{currentUser.role}</span>.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Visible Portfolio</p>
              <p className="text-2xl font-bold text-slate-900">{visibleSmmes.length}</p>
              <p className="text-[11px] text-emerald-700 font-medium">SMMEs in scope</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Monthly Turnover</p>
              <p className="text-2xl font-bold text-slate-900">
                R{(totalRevenue / 1000000).toFixed(2)}M
              </p>
              <p className="text-[11px] text-slate-500">Combined monthly</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Jobs Sustained</p>
              <p className="text-2xl font-bold text-slate-900">{totalJobs}</p>
              <p className="text-[11px] text-slate-500">Direct employees</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Open EDO Tasks</p>
              <p className="text-2xl font-bold text-amber-600">{openTasks.length}</p>
              <p className="text-[11px] text-slate-500">Auto &amp; stage tasks</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
          <div className="aspect-video w-full bg-slate-900 relative overflow-hidden">
            <img
              src="/images/facility-kimberley.svg"
              alt="NCST Kimberley Incubation Hubs"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-900">Kimberley Hubs A &amp; B</p>
              <p className="text-[11px] text-slate-500">
                20+ EDOs &amp; Rural Outreach Districts
              </p>
            </div>
            <Link
              href="/smmes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
            >
              View CRM <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mandate Equity & Sector Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Transformation Mandate</h2>
            <Users className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">PDI-Owned Enterprises</span>
              <span className="font-bold text-slate-900">{pdiPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-700 h-2 rounded-full" style={{ width: `${pdiPct}%` }} />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Women-Owned</span>
              <span className="font-bold text-slate-900">{womenPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${womenPct}%` }} />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Youth-Owned</span>
              <span className="font-bold text-slate-900">{youthPct}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-sky-600 h-2 rounded-full" style={{ width: `${youthPct}%` }} />
            </div>
            <p className="text-[11px] text-slate-500 pt-1">
              Persons with Disabilities-owned: <strong className="text-slate-800">{disabilityCount}</strong>{" "}
              enterprises
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">ROBODT 6-Stage Funnel</h2>
            <Building2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {ROBODT_STAGES.map((stage) => {
              const count = visibleSmmes.filter((s) => s.robodt_stage === stage).length;
              return (
                <div
                  key={stage}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <span className="font-medium text-slate-700">{stage}</span>
                  <span className="font-bold text-emerald-800">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900">Sector &amp; Cost Guardrails</h2>
            <Cpu className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="space-y-2 text-xs mb-4">
            {sectorBreakdown.map((item) => (
              <div key={item.sector} className="flex justify-between">
                <span className="text-slate-600">{item.sector}</span>
                <span className="font-bold text-slate-900">{item.count} SMMEs</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-600">AI &amp; Messaging Spend</span>
              <span className="font-bold text-slate-900">
                R{currentAiSpendZar.toFixed(2)} / R{aiMonthlyCapZar.toLocaleString()}
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-2 rounded-full"
                style={{ width: `${aiUtilizationPct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              {usageLedger.length} metered calls • ERPNext v16 Adapter: Ready
            </p>
          </div>
        </div>
      </div>

      {/* Intervention Tasks & Early Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              EDO Intervention Tasks ({openTasks.length} Open)
            </h2>
            <Link href="/incubation" className="text-xs font-semibold text-emerald-700">
              Open Growth Wheel →
            </Link>
          </div>
          <div className="space-y-2.5">
            {tasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        task.priority === "Critical"
                          ? "bg-red-100 text-red-800"
                          : task.priority === "High"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">{task.smme_name}</span>
                    <span className="text-[11px] text-slate-500">• {task.source}</span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{task.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Assigned: {task.assigned_edo_name} • Due {task.due_date}
                  </p>
                </div>
                <button
                  onClick={() =>
                    updateTaskStatus(
                      task.id,
                      task.status === "Completed" ? "Open" : "Completed"
                    )
                  }
                  className={`shrink-0 px-2.5 py-1 rounded text-xs font-semibold border ${
                    task.status === "Completed"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {task.status === "Completed" ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  ) : (
                    "Mark Done"
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              At-Risk &amp; Compliance Alerts ({atRiskSmmes.length})
            </h2>
            <ShieldAlert className="h-4 w-4 text-amber-600" />
          </div>
          <div className="space-y-2">
            {atRiskSmmes.map((s) => (
              <div
                key={s.id}
                className="p-3 rounded-lg border border-amber-200 bg-amber-50/60 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    {s.trading_name} ({s.sector})
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    B-BBEE Exp: {s.bbbee_expiry} • Tax Pin Exp: {s.tax_clearance_expiry} • Stage:{" "}
                    {s.robodt_stage}
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-900">
                  EDO: {s.assigned_edo_name.split(" ")[0]}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Recent Immutable Audit Trail
            </h3>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded">
                  <span className="font-semibold text-slate-900">{log.action}</span> by{" "}
                  {log.actor_name} — {log.details}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
