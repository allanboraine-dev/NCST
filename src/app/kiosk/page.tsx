"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageSquare, PhoneCall, TabletSmartphone, UserCheck } from "lucide-react";
import { usePlatform } from "@/components/PlatformProvider";
import type { KioskEnquiry, Sector } from "@/types/domain";

export default function KioskPage() {
  const { kioskEnquiries, addKioskEnquiry, updateKioskStatus } = usePlatform();

  const [visitorName, setVisitorName] = useState("");
  const [enterpriseName, setEnterpriseName] = useState("");
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<KioskEnquiry["channel"]>("Walk-In");
  const [sector, setSector] = useState<Sector>("Renewable Energy");
  const [facility, setFacility] = useState<KioskEnquiry["facility"]>("Kimberley Hub A");
  const [purpose, setPurpose] = useState("");
  const [routedEdo, setRoutedEdo] = useState("Thandiwe Ndlovu");
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !enterpriseName.trim()) return;
    addKioskEnquiry({
      visitor_name: visitorName.trim(),
      enterprise_name: enterpriseName.trim(),
      phone: phone.trim() || "082 000 0000",
      channel,
      sector,
      facility,
      purpose: purpose.trim() || "General incubation enquiry",
      routed_edo_name: routedEdo,
    });
    setSubmittedMsg(`Checked in ${visitorName} and routed to ${routedEdo}.`);
    setVisitorName("");
    setEnterpriseName("");
    setPhone("");
    setPurpose("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Facility Walk-In Kiosk &amp; Service Desk
        </h1>
        <p className="text-sm text-slate-600">
          Touchscreen reception check-in for Kimberley Hub A &amp; Hub B across Walk-In, Phone,
          Email, and WhatsApp channels.
        </p>
      </div>

      {submittedMsg && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          {submittedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Touchscreen Check-In Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <TabletSmartphone className="h-5 w-5 text-emerald-700" />
            <h2 className="text-lg font-bold text-slate-900">Touchscreen Visitor Check-In</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(["Walk-In", "Phone", "Email", "WhatsApp"] as KioskEnquiry["channel"][]).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition-colors ${
                  channel === ch
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Visitor Full Name"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="Enterprise / Trading Name"
              value={enterpriseName}
              onChange={(e) => setEnterpriseName(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
            <input
              placeholder="Mobile / WhatsApp Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as Sector)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Renewable Energy">Renewable Energy</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="ICT">ICT</option>
              <option value="Other">Other</option>
            </select>
            <select
              value={facility}
              onChange={(e) => setFacility(e.target.value as KioskEnquiry["facility"])}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Kimberley Hub A">Kimberley Hub A</option>
              <option value="Kimberley Hub B">Kimberley Hub B</option>
            </select>
            <select
              value={routedEdo}
              onChange={(e) => setRoutedEdo(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Thandiwe Ndlovu">Route to: Thandiwe Ndlovu (Hub A)</option>
              <option value="Pieter van der Merwe">Route to: Pieter van der Merwe (Hub B)</option>
            </select>
          </div>

          <textarea
            rows={2}
            placeholder="Purpose of visit / support requested..."
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800"
          >
            Log Enquiry &amp; Notify EDO
          </button>
        </form>

        {/* Live Reception Queue */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              Live Reception &amp; Service Queue ({kioskEnquiries.length})
            </h2>
            <MessageSquare className="h-5 w-5 text-emerald-700" />
          </div>

          <div className="space-y-3">
            {kioskEnquiries.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-bold uppercase">
                      {q.channel}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{q.visitor_name}</span>
                    <span className="text-xs text-slate-500">({q.enterprise_name})</span>
                  </div>
                  <p className="text-xs text-slate-700">{q.purpose}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-2">
                    <PhoneCall className="h-3 w-3" /> {q.phone} •{" "}
                    <UserCheck className="h-3 w-3" /> {q.routed_edo_name} ({q.facility})
                  </p>
                </div>

                <select
                  value={q.status}
                  onChange={(e) =>
                    updateKioskStatus(q.id, e.target.value as KioskEnquiry["status"])
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                >
                  <option value="Waiting">Waiting</option>
                  <option value="In Consultation">In Consultation</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
