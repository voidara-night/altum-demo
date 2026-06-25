"use client";

import { CLASSIFICATIONS, FOLLOW_UP_STATUSES } from "@altum/shared";
import Link from "next/link";
import { useState } from "react";
import useSWR from "swr";
import { ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { api } from "@/lib/api-client";
import { CLASSIFICATION_META, STATUS_META } from "@/lib/i18n";

export default function DashboardPage() {
  const [classification, setClassification] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");

  const params = new URLSearchParams();
  if (classification) params.set("classification", classification);
  if (status) params.set("status", status);
  if (q.trim()) params.set("q", q.trim());
  const query = params.toString();

  const { data: leads, isLoading } = useSWR(`/leads?${query}`, () =>
    api.listLeads(query),
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-500">
            {leads ? `${leads.length} resultado(s)` : "…"} en esta ubicación
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar nombre o teléfono"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <select
            value={classification}
            onChange={(e) => setClassification(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Todas las clasificaciones</option>
            {CLASSIFICATIONS.map((c) => (
              <option key={c} value={c}>
                {CLASSIFICATION_META[c].label}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Todos los estados</option>
            {FOLLOW_UP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Cliente</th>
              <th className="px-5 py-3">Clasificación</th>
              <th className="px-5 py-3">Puntaje</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  Cargando leads…
                </td>
              </tr>
            )}
            {leads && leads.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  No hay leads con estos filtros.
                </td>
              </tr>
            )}
            {leads?.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50">
                <td className="px-5 py-3">
                  <Link
                    href={`/dashboard/leads/${lead.id}`}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {lead.fullName}
                  </Link>
                  <div className="font-mono text-xs text-slate-400">
                    {lead.phone}
                  </div>
                </td>
                <td className="px-5 py-3">
                  <ClassificationBadge value={lead.classification} />
                </td>
                <td className="px-5 py-3 font-semibold text-slate-700">
                  {lead.score}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge value={lead.status} />
                </td>
                <td className="px-5 py-3 text-slate-500">
                  {new Date(lead.createdAt).toLocaleDateString("es-MX")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
