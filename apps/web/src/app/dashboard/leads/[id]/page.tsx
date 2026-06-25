"use client";

import { allowedTransitions, BDC_SNIPPETS_ES } from "@altum/shared";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { api } from "@/lib/api-client";
import { optionLabelEs, STATUS_META } from "@/lib/i18n";

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const id = String(params.id);
  const {
    data: lead,
    isLoading,
    mutate,
  } = useSWR(id ? ["lead", id] : null, () => api.getLead(id));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
      await mutate();
    } finally {
      setBusy(false);
    }
  }

  if (isLoading || !lead) {
    return <div className="text-slate-400">Cargando lead…</div>;
  }

  const sr = lead.scoreResult;

  return (
    <div>
      <Link
        href="/dashboard"
        className="text-sm font-medium text-slate-500 hover:text-slate-700"
      >
        ← Volver a leads
      </Link>

      {/* header */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{lead.fullName}</h1>
          <p className="font-mono text-sm text-slate-500">{lead.phone}</p>
        </div>
        <div className="flex items-center gap-3">
          <ClassificationBadge value={lead.classification} />
          <StatusBadge value={lead.status} />
          <div className="text-right">
            <div className="text-2xl font-bold text-slate-900">
              {lead.score}
              <span className="text-base font-normal text-slate-400">
                /{sr.maxScore}
              </span>
            </div>
            <div className="text-xs text-slate-400">puntos</div>
          </div>
        </div>
      </div>

      {sr.appliedRule && (
        <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
          <span className="font-semibold">Regla aplicada ({sr.appliedRule}):</span>{" "}
          {sr.appliedReasonEs}
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* score breakdown */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Desglose del puntaje
          </h2>
          <div className="space-y-4">
            {sr.breakdown.map((b) => (
              <div key={b.questionId}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-slate-700">
                    {b.labelEs}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-slate-500">
                    {b.points}/{b.maxPoints}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{
                      width: `${Math.round((b.points / b.maxPoints) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  {b.selected
                    .map((s) => optionLabelEs(b.questionId, s))
                    .join(", ")}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Rúbrica versión {sr.configVersion}
          </p>
        </section>

        {/* conversation */}
        <section className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Conversación de WhatsApp
          </h2>
          <div className="mb-4 flex-1 space-y-3 overflow-y-auto" style={{ maxHeight: 360 }}>
            {lead.messages.length === 0 && (
              <p className="text-sm text-slate-400">Sin mensajes todavía.</p>
            )}
            {lead.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.direction === "OUTBOUND" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                    m.direction === "OUTBOUND"
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${m.direction === "OUTBOUND" ? "text-emerald-100" : "text-slate-400"}`}
                  >
                    {new Date(m.createdAt).toLocaleString("es-MX", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BDC_SNIPPETS_ES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setText(s.body)}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="mt-2 flex gap-2">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              placeholder="Escriba un mensaje…"
              className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={busy || !text.trim()}
              onClick={() =>
                act(async () => {
                  await api.sendMessage(id, text.trim());
                  setText("");
                })
              }
              className="rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40"
            >
              Enviar
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => act(() => api.simulateReply(id))}
            className="mt-2 text-xs font-medium text-brand-600 hover:text-brand-700 disabled:opacity-40"
          >
            ⚡ Simular respuesta del cliente
          </button>
        </section>

        {/* answers */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Respuestas
          </h2>
          <dl className="space-y-2 text-sm">
            {sr.breakdown.map((b) => (
              <div key={b.questionId} className="flex justify-between gap-3">
                <dt className="text-slate-500">{b.labelEs}</dt>
                <dd className="text-right font-medium text-slate-800">
                  {b.selected
                    .map((s) => optionLabelEs(b.questionId, s))
                    .join(", ")}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* status control */}
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Estado de seguimiento
          </h2>
          <p className="mb-4 text-sm text-slate-500">
            Actual: <StatusBadge value={lead.status} />
          </p>
          <div className="flex flex-wrap gap-2">
            {allowedTransitions(lead.status).length === 0 && (
              <span className="text-sm text-slate-400">
                Estado final, sin cambios disponibles.
              </span>
            )}
            {allowedTransitions(lead.status).map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => act(() => api.updateStatus(id, s))}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-400 hover:bg-brand-50 disabled:opacity-40"
              >
                → {STATUS_META[s].label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
