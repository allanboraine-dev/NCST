"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardCheck, Layers, ShieldAlert } from "lucide-react";
import { GrowthWheelRadar } from "@/components/GrowthWheelRadar";
import { usePlatform } from "@/components/PlatformProvider";
import { canOverrideRobodtGate } from "@/lib/popia";
import {
  GROWTH_WHEEL_DIMENSIONS,
  ROBODT_STAGES,
  type GrowthWheelScores,
  type RobodtStage,
} from "@/types/domain";

const DEFAULT_SCORES: GrowthWheelScores = {
  Governance: 3,
  Finance: 2,
  Market: 4,
  Operations: 3,
  People: 4,
  Product: 4,
  Technology: 3,
  Strategy: 3,
  Funding: 2,
  Legal: 4,
  Impact: 5,
  Sustainability: 4,
};

export default function IncubationEnginePage() {
  const {
    visibleSmmes,
    growthWheels,
    saveGrowthWheel,
    saveSybDiagnostic,
    advanceRobodtStage,
    currentUser,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<"wheel" | "syb" | "robodt">("wheel");
  const [selectedSmmeId, setSelectedSmmeId] = useState(visibleSmmes[0]?.id || "");
  const [scores, setScores] = useState<GrowthWheelScores>(DEFAULT_SCORES);
  const [notes, setNotes] = useState("");
  const [threshold, setThreshold] = useState(3);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // ILO SYB state
  const [sybRegistered, setSybRegistered] = useState(true);
  const [sybMarketValidated, setSybMarketValidated] = useState(true);
  const [sybBookkeeping, setSybBookkeeping] = useState(false);
  const [sybMonths, setSybMonths] = useState(14);
  const [sybJobsTarget, setSybJobsTarget] = useState(8);

  // ROBODT override state
  const [overrideReason, setOverrideReason] = useState("");

  const smme = visibleSmmes.find((s) => s.id === selectedSmmeId) || visibleSmmes[0];

  const smmeWheelHistory = useMemo(
    () =>
      growthWheels
        .filter((g) => g.smme_id === smme?.id)
        .sort((a, b) => b.version - a.version),
    [growthWheels, smme?.id]
  );

  const handleSaveWheel = () => {
    if (!smme) return;
    const { createdTasksCount } = saveGrowthWheel(smme.id, scores, notes, threshold);
    setFeedbackMsg(
      `Saved new Growth Wheel version for ${smme.trading_name}. Auto-created ${createdTasksCount} EDO intervention task(s) for dimensions below ${threshold}/5.`
    );
    setNotes("");
  };

  const handleRunSyb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!smme) return;
    let total = 25;
    if (sybRegistered) total += 20;
    if (sybMarketValidated) total += 20;
    if (sybBookkeeping) total += 15;
    total += Math.min(12, Math.round(sybMonths / 3));
    total += Math.min(8, sybJobsTarget);
    total = Math.min(100, total);

    const tier =
      total >= 82
        ? "Scale-Ready"
        : total >= 68
        ? "Growth"
        : total >= 52
        ? "Foundation"
        : "Pre-Incubation";

    const summary = `SYB Score ${total}/100 placed ${smme.trading_name} in ${tier} tier. ${
      !sybBookkeeping ? "Priority: implement monthly cashbook & SARS readiness." : "Financial records verified."
    }`;
    saveSybDiagnostic(
      smme.id,
      { sybRegistered, sybMarketValidated, sybBookkeeping, sybMonths, sybJobsTarget },
      total,
      tier,
      summary
    );
    setFeedbackMsg(summary);
  };

  const handleAdvanceStage = (smmeId: string, currentStage: RobodtStage, isOverride: boolean) => {
    const idx = ROBODT_STAGES.indexOf(currentStage);
    if (idx < 0 || idx >= ROBODT_STAGES.length - 1) return;
    const nextStage = ROBODT_STAGES[idx + 1];
    const res = advanceRobodtStage(smmeId, nextStage, isOverride, overrideReason);
    if (!res.ok) {
      setFeedbackMsg(res.error || "Transition blocked.");
    } else {
      setFeedbackMsg(`Transitioned to ${nextStage}${isOverride ? " (Manager Override logged)" : ""}.`);
      setOverrideReason("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Incubation Methodology Engine</h1>
          <p className="text-sm text-slate-600">
            Elements of Growth Wheel (12 Dimensions), ILO Start Your Business (SYB), &amp; ROBODT
            6-Stage Gating
          </p>
        </div>

        <select
          value={smme?.id || ""}
          onChange={(e) => setSelectedSmmeId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium"
        >
          {visibleSmmes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.trading_name} ({s.robodt_stage})
            </option>
          ))}
        </select>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            {feedbackMsg}
          </span>
          <button onClick={() => setFeedbackMsg(null)} className="text-xs font-bold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: "wheel", label: "Growth Wheel (12-Axis Radar)" },
          { id: "syb", label: "ILO SYB Diagnostic" },
          { id: "robodt", label: "ROBODT 6-Stage Gating" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as "wheel" | "syb" | "robodt")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-emerald-700 text-emerald-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: GROWTH WHEEL */}
      {activeTab === "wheel" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900">
                12-Axis Growth Wheel Radar
              </h2>
              <span className="text-xs text-slate-500">
                Dashed amber ring = threshold ({threshold}/5)
              </span>
            </div>
            <GrowthWheelRadar
              currentScores={scores}
              previousScores={smmeWheelHistory[0]?.scores || null}
            />
            <p className="text-xs text-slate-500 mt-2 text-center">
              Solid green: active assessment • Dashed grey: previous saved version (
              {smmeWheelHistory[0] ? `v${smmeWheelHistory[0].version}` : "none"})
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Score 12 Dimensions (1–5)</h2>
              <label className="text-xs text-slate-600 flex items-center gap-1.5">
                Auto-Task Threshold:
                <select
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="border border-slate-300 rounded px-1.5 py-0.5 text-xs"
                >
                  <option value={2}>&lt; 2</option>
                  <option value={3}>&lt; 3</option>
                  <option value={4}>&lt; 4</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GROWTH_WHEEL_DIMENSIONS.map((dim) => (
                <div key={dim} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className={scores[dim] < threshold ? "text-red-700" : "text-slate-800"}>
                      {dim}
                    </span>
                    <span>{scores[dim]}/5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={scores[dim]}
                    onChange={(e) =>
                      setScores((prev) => ({ ...prev, [dim]: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-700"
                  />
                </div>
              ))}
            </div>

            <textarea
              rows={2}
              placeholder="EDO assessment notes & evidence..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            />

            <button
              onClick={handleSaveWheel}
              className="w-full py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              Save Assessment Version &amp; Auto-Create EDO Tasks
            </button>

            {smmeWheelHistory.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700 mb-1.5">Versioned History</p>
                <div className="space-y-1 max-h-28 overflow-y-auto text-xs">
                  {smmeWheelHistory.map((h) => (
                    <div key={h.id} className="flex justify-between text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded">
                      <span>
                        <strong>v{h.version}</strong> ({h.assessed_at.slice(0, 10)}) — {h.assessed_by}
                      </span>
                      <span className="font-bold text-emerald-800">Avg {h.average_score}/5</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ILO SYB DIAGNOSTIC */}
      {activeTab === "syb" && (
        <form
          onSubmit={handleRunSyb}
          className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm max-w-2xl space-y-4"
        >
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-emerald-700" />
            <h2 className="text-lg font-bold text-slate-900">
              ILO Start Your Business (SYB) Intake Diagnostic
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Target Enterprise: <strong>{smme?.trading_name}</strong> (Current Tier: {smme?.syb_tier})
          </p>

          <div className="space-y-3 text-sm">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={sybRegistered}
                onChange={(e) => setSybRegistered(e.target.checked)}
                className="rounded accent-emerald-700"
              />
              CIPC &amp; SARS registration active (+20 pts)
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={sybMarketValidated}
                onChange={(e) => setSybMarketValidated(e.target.checked)}
                className="rounded accent-emerald-700"
              />
              Verified paying customers or signed LOIs (+20 pts)
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={sybBookkeeping}
                onChange={(e) => setSybBookkeeping(e.target.checked)}
                className="rounded accent-emerald-700"
              />
              Monthly management accounts / cashbook maintained (+15 pts)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Months in Operation
                </label>
                <input
                  type="number"
                  min={0}
                  value={sybMonths}
                  onChange={(e) => setSybMonths(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  12-Month Job Creation Target
                </label>
                <input
                  type="number"
                  min={1}
                  value={sybJobsTarget}
                  onChange={(e) => setSybJobsTarget(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
          >
            Calculate SYB Score &amp; Place Tier
          </button>
        </form>
      )}

      {/* TAB 3: ROBODT 6-STAGE BOARD */}
      {activeTab === "robodt" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-700">
              <Layers className="h-4 w-4 text-emerald-700" />
              <span>
                <strong>Stage Gating:</strong> Standard progression requires exit checklist.{" "}
                <strong>Manager Override</strong> requires CEO or Programme Manager role + audit
                reason.
              </span>
            </div>
            <input
              placeholder="Manager override audit reason (if overriding)..."
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-full sm:w-80"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {ROBODT_STAGES.map((stage) => {
              const stageSmmes = visibleSmmes.filter((s) => s.robodt_stage === stage);
              const isLast = stage === "Track";
              return (
                <div
                  key={stage}
                  className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                      {stage}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {stageSmmes.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {stageSmmes.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5"
                      >
                        <p className="font-bold text-slate-900 leading-tight">{item.trading_name}</p>
                        <p className="text-[11px] text-slate-500">{item.sector}</p>
                        {!isLast && (
                          <div className="flex flex-col gap-1 pt-1">
                            <button
                              onClick={() => handleAdvanceStage(item.id, stage, false)}
                              className="w-full py-1 rounded bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800"
                            >
                              Advance Gate →
                            </button>
                            <button
                              onClick={() => handleAdvanceStage(item.id, stage, true)}
                              disabled={!canOverrideRobodtGate(currentUser.role)}
                              className="w-full py-1 rounded border border-amber-300 bg-amber-50 text-amber-900 text-[11px] font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1"
                            >
                              {!canOverrideRobodtGate(currentUser.role) ? (
                                <AlertCircle className="h-3 w-3" />
                              ) : (
                                <ShieldAlert className="h-3 w-3" />
                              )}
                              Override
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
