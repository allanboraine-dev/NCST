"use client";

import React, { useState } from "react";
import { CalendarDays, CloudOff, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import type { CalendarSession } from "@/types/domain";

export default function CalendarAndFieldPwaPage() {
  const {
    visibleSmmes,
    calendarSessions,
    addCalendarSession,
    offlineQueue,
    isOnline,
    queueOfflineFieldCapture,
    syncOfflineQueue,
  } = usePlatform();

  // Calendar state
  const [title, setTitle] = useState("");
  const [smmeId, setSmmeId] = useState(visibleSmmes[0]?.id || "");
  const [edoName, setEdoName] = useState("Thandiwe Ndlovu");
  const [billingType, setBillingType] = useState<CalendarSession["billing_type"]>("Funded");
  const [startTime, setStartTime] = useState("2026-11-30T10:00");
  const [endTime, setEndTime] = useState("2026-11-30T11:30");
  const [calMsg, setCalMsg] = useState<string | null>(null);

  // Offline Field Capture state
  const [fieldNote, setFieldNote] = useState("");
  const [fieldSmmeId, setFieldSmmeId] = useState(visibleSmmes[0]?.id || "");
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const billableHours = calendarSessions
    .filter((c) => c.billing_type === "Billable")
    .reduce((s, c) => s + c.hours, 0);
  const fundedHours = calendarSessions
    .filter((c) => c.billing_type === "Funded")
    .reduce((s, c) => s + c.hours, 0);
  const internalHours = calendarSessions
    .filter((c) => c.billing_type === "Internal")
    .reduce((s, c) => s + c.hours, 0);

  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault();
    const smme = visibleSmmes.find((s) => s.id === smmeId);
    const hours = Math.max(
      0.5,
      Number(
        (
          (new Date(endTime).getTime() - new Date(startTime).getTime()) /
          3600000
        ).toFixed(2)
      )
    );
    const res = addCalendarSession({
      smme_id: smme?.id || null,
      smme_name: smme?.trading_name || "NCST Internal",
      edo_name: edoName,
      title: title.trim() || "EDO Advisory Session",
      facility: smme?.facility || "Kimberley Hub A",
      start_time: new Date(startTime).toISOString(),
      end_time: new Date(endTime).toISOString(),
      hours,
      billing_type: billingType,
    });
    if (!res.ok) {
      setCalMsg(res.conflict || "Conflict detected.");
    } else {
      setCalMsg("Session scheduled without conflicts.");
      setTitle("");
    }
  };

  const handleSaveOfflineNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const smme = visibleSmmes.find((s) => s.id === fieldSmmeId);
    if (!smme || !fieldNote.trim()) return;
    await queueOfflineFieldCapture("field_note", smme.id, smme.trading_name, {
      note: fieldNote.trim(),
      district: smme.district,
    });
    setFieldNote("");
    setSyncMsg(`Saved to IndexedDB offline queue for ${smme.trading_name}.`);
  };

  const handleSyncNow = async () => {
    const count = await syncOfflineQueue();
    setSyncMsg(
      count > 0
        ? `Synced ${count} offline field item(s) to NCST central audit & portfolio.`
        : "No pending offline items to sync."
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Master Calendar &amp; Offline Field PWA
        </h1>
        <p className="text-sm text-slate-600">
          Conflict-checked EDO session booking, billable/funded/internal hours, and IndexedDB
          offline capture for low-signal Northern Cape districts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Master Calendar */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-emerald-700" /> EDO Master Calendar
            </h2>
            <div className="flex gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                Funded: {fundedHours}h
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-800">
                Billable: {billableHours}h
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                Internal: {internalHours}h
              </span>
            </div>
          </div>

          <form onSubmit={handleBookSession} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              required
              placeholder="Session Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={smmeId}
              onChange={(e) => setSmmeId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {visibleSmmes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trading_name}
                </option>
              ))}
            </select>
            <select
              value={edoName}
              onChange={(e) => setEdoName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Thandiwe Ndlovu">Thandiwe Ndlovu</option>
              <option value="Pieter van der Merwe">Pieter van der Merwe</option>
            </select>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <select
              value={billingType}
              onChange={(e) => setBillingType(e.target.value as CalendarSession["billing_type"])}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Funded">Funded</option>
              <option value="Billable">Billable</option>
              <option value="Internal">Internal</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              Book Session
            </button>
          </form>

          {calMsg && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
              {calMsg}
            </p>
          )}

          <div className="space-y-2 max-h-60 overflow-y-auto pt-2 border-t border-slate-100">
            {calendarSessions.map((c) => (
              <div
                key={c.id}
                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-slate-900">{c.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {c.smme_name} • {c.edo_name} • {c.start_time.slice(0, 16).replace("T", " ")}
                  </p>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold h-fit">
                  {c.billing_type} ({c.hours}h)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Offline-First Field PWA Queue */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CloudOff className="h-5 w-5 text-amber-600" /> Rural Field PWA (IndexedDB Queue)
            </h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                isOnline ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {isOnline ? "Signal Detected" : "Offline"}
            </span>
          </div>

          <form onSubmit={handleSaveOfflineNote} className="space-y-3">
            <select
              value={fieldSmmeId}
              onChange={(e) => setFieldSmmeId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            >
              {visibleSmmes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trading_name} — {s.district}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              placeholder="Capture rural site visit observations (stored locally in IndexedDB until signal returns)..."
              value={fieldNote}
              onChange={(e) => setFieldNote(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                Queue Offline Capture
              </button>
              <button
                type="button"
                onClick={handleSyncNow}
                className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-800"
              >
                <RefreshCw className="h-4 w-4" /> Sync Now
              </button>
            </div>
          </form>

          {syncMsg && (
            <p className="text-xs font-medium text-emerald-900 bg-emerald-50 p-2.5 rounded border border-emerald-200">
              {syncMsg}
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-2 max-h-52 overflow-y-auto">
            <p className="text-xs font-bold text-slate-700">
              Local IndexedDB Queue ({offlineQueue.length} items)
            </p>
            {offlineQueue.length === 0 ? (
              <p className="text-xs text-slate-500">No offline field captures queued yet.</p>
            ) : (
              offlineQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between items-center gap-2"
                >
                  <div>
                    <p className="font-bold text-slate-900">{item.smme_name}</p>
                    <p className="text-[11px] text-slate-600">
                      {String(item.payload.note || item.type)}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.synced
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.synced ? "Synced" : "Pending"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
