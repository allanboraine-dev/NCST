"use client";

import React, { useState } from "react";
import { AlertTriangle, Megaphone, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";

export default function AiStudioPage() {
  const {
    visibleSmmes,
    usageLedger,
    currentAiSpendZar,
    aiMonthlyCapZar,
    aiThrottlePct,
    logUsage,
  } = usePlatform();

  const [selectedSmmeId, setSelectedSmmeId] = useState(visibleSmmes[0]?.id || "");
  const [mode, setMode] = useState<"diagnosis" | "marketing">("diagnosis");
  const [customPrompt, setCustomPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState<string | null>(null);
  const [guardrailError, setGuardrailError] = useState<string | null>(null);

  const smme = visibleSmmes.find((s) => s.id === selectedSmmeId) || visibleSmmes[0];
  const spendPct = Math.min(100, Math.round((currentAiSpendZar / aiMonthlyCapZar) * 100));
  const isNearCap = spendPct >= aiThrottlePct;

  const handleGenerate = async () => {
    if (!smme) return;
    setLoading(true);
    setGuardrailError(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          smmeName: smme.trading_name,
          sector: smme.sector,
          stage: smme.robodt_stage,
          monthlyRevenueZar: smme.monthly_revenue_zar,
          status: smme.status,
          customPrompt,
        }),
      });
      const data = (await res.json()) as {
        output: string;
        modelName: string;
        inputTokens: number;
        outputTokens: number;
        costZar: number;
      };

      const ledgerRes = logUsage({
        smme_id: smme.id,
        module: mode === "diagnosis" ? "ai_diagnosis" : "ai_marketing",
        model_name: data.modelName,
        input_tokens: data.inputTokens,
        output_tokens: data.outputTokens,
        cost_zar: data.costZar,
      });

      if (!ledgerRes.ok) {
        setGuardrailError(ledgerRes.reason || "Monthly AI spend cap reached.");
        return;
      }
      setResultText(data.output);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Metered AI Diagnosis &amp; Marketing Studio
          </h1>
          <p className="text-sm text-slate-600">
            Lightweight model routing (<code>gemini-2.5-flash-lite</code>), officer-reviewed
            recommendations, and strict monthly ZAR spend caps.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs min-w-[240px]">
          <div className="flex justify-between font-semibold mb-1">
            <span>Monthly Spend Cap</span>
            <span>
              R{currentAiSpendZar.toFixed(2)} / R{aiMonthlyCapZar.toLocaleString()} ({spendPct}%)
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-2 rounded-full ${isNearCap ? "bg-amber-500" : "bg-emerald-600"}`}
              style={{ width: `${spendPct}%` }}
            />
          </div>
        </div>
      </div>

      {guardrailError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          {guardrailError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setMode("diagnosis")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border ${
                mode === "diagnosis"
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <Stethoscope className="h-4 w-4" /> AI Business Health &amp; Early Warning
            </button>
            <button
              onClick={() => setMode("marketing")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border ${
                mode === "marketing"
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              <Megaphone className="h-4 w-4" /> AI Marketing &amp; Brand Kit Studio
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={smme?.id || ""}
              onChange={(e) => setSelectedSmmeId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {visibleSmmes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trading_name} ({s.sector} • {s.status})
                </option>
              ))}
            </select>
            <input
              placeholder="Optional campaign focus or diagnostic question..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !smme}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4 text-amber-400" />
            {loading ? "Generating Metered Output..." : "Run Metered AI Generation"}
          </button>

          {resultText && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Officer-Reviewed Recommendation (EDO Sign-Off Required)
              </div>
              <pre className="whitespace-pre-wrap text-xs text-slate-800 font-sans leading-relaxed">
                {resultText}
              </pre>
            </div>
          )}
        </div>

        {/* Usage Ledger */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Metered Usage Ledger ({usageLedger.length})
          </h2>
          <p className="text-xs text-slate-500">
            Every AI token call and WhatsApp/SMS send is logged per tenant &amp; module.
          </p>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {usageLedger.map((entry) => (
              <div
                key={entry.id}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-slate-900">{entry.module}</p>
                  <p className="text-[11px] text-slate-500">
                    {entry.model_name} • {entry.input_tokens + entry.output_tokens} tok
                  </p>
                </div>
                <span className="font-mono font-bold text-emerald-800">
                  R{entry.cost_zar.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
