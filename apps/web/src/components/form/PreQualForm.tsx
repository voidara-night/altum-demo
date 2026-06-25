"use client";

import {
  QUESTIONS,
  createLeadSchema,
  scoreLead,
  type DealerDTO,
  type LeadAnswers,
  type LeadDetailDTO,
} from "@altum/shared";
import { useEffect, useMemo, useState } from "react";
import { api, ApiClientError } from "@/lib/api-client";
import { RESULT_COPY } from "@/lib/i18n";

const TOTAL_STEPS = QUESTIONS.length + 1; // five questions + contact step

export function PreQualForm() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<LeadAnswers>>({});
  const [dealers, setDealers] = useState<DealerDTO[]>([]);
  const [dealerSlug, setDealerSlug] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LeadDetailDTO | null>(null);

  useEffect(() => {
    api
      .dealers()
      .then((d) => {
        setDealers(d);
        if (d[0]) setDealerSlug(d[0].slug);
      })
      .catch(() => setDealers([]));
  }, []);

  const allAnswered = QUESTIONS.every((q) => {
    const v = answers[q.id];
    return q.id === "idType" ? Array.isArray(v) && v.length > 0 : v !== undefined;
  });

  const preview = useMemo(
    () => (allAnswered ? scoreLead(answers as LeadAnswers) : null),
    [allAnswered, answers],
  );

  function goNext() {
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }
  function goBack() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function selectSingle(qid: keyof LeadAnswers, value: string) {
    if (qid === "bankAccount") {
      setAnswers((a) => ({ ...a, bankAccount: value === "true" }));
    } else {
      setAnswers((a) => ({ ...a, [qid]: value }));
    }
    setTimeout(goNext, 120);
  }

  function toggleMulti(value: string) {
    setAnswers((a) => {
      const cur = (a.idType ?? []) as string[];
      let next: string[];
      if (value === "NONE") {
        next = cur.includes("NONE") ? [] : ["NONE"];
      } else {
        const without = cur.filter((v) => v !== "NONE");
        next = without.includes(value)
          ? without.filter((v) => v !== value)
          : [...without, value];
      }
      return { ...a, idType: next as LeadAnswers["idType"] };
    });
  }

  async function submit() {
    setError(null);
    const parsed = createLeadSchema.safeParse({
      dealerSlug,
      fullName,
      phone,
      preferredLang: "es",
      answers,
    });
    if (!parsed.success) {
      const first = Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .filter(Boolean)[0];
      setError(first ?? "Revise sus datos por favor.");
      return;
    }
    setSubmitting(true);
    try {
      const lead = await api.createLead(parsed.data);
      setResult(lead);
    } catch (e) {
      setError(
        e instanceof ApiClientError
          ? e.message
          : "No pudimos enviar su solicitud. Intente de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (result) return <ResultCard lead={result} />;

  const question = QUESTIONS[step];
  const isContactStep = step === QUESTIONS.length;

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* progress */}
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs font-medium text-slate-500">
          <span>
            Paso {step + 1} de {TOTAL_STEPS}
          </span>
          <span>{Math.round(((step + 1) / TOTAL_STEPS) * 100)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        {!isContactStep && question && (
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {question.labelEs}
            </h2>
            {question.helpEs && (
              <p className="mt-1 text-sm text-slate-500">{question.helpEs}</p>
            )}

            <div className="mt-5 grid gap-3">
              {question.options.map((opt) => {
                const selected =
                  question.input === "multi"
                    ? ((answers.idType ?? []) as string[]).includes(opt.value)
                    : question.id === "bankAccount"
                      ? answers.bankAccount === (opt.value === "true")
                      : answers[question.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      question.input === "multi"
                        ? toggleMulti(opt.value)
                        : selectSingle(question.id, opt.value)
                    }
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50"
                    }`}
                  >
                    {opt.labelEs}
                    {selected && <span className="text-brand-600">✓</span>}
                  </button>
                );
              })}
            </div>

            {question.input === "multi" && (
              <button
                type="button"
                onClick={goNext}
                disabled={((answers.idType ?? []) as string[]).length === 0}
                className="mt-5 w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continuar
              </button>
            )}
          </div>
        )}

        {isContactStep && (
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              ¡Último paso! ¿A dónde le enviamos su respuesta?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Le escribiremos por WhatsApp con su resultado.
            </p>

            {preview && (
              <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
                Resultado preliminar (calculado al instante en su navegador):{" "}
                <span className="font-semibold text-slate-900">
                  {preview.total} / {preview.maxScore} puntos
                </span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Ubicación
                </label>
                <select
                  value={dealerSlug}
                  onChange={(e) => setDealerSlug(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                >
                  {dealers.length === 0 && <option value="">Cargando…</option>}
                  {dealers.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name} — {d.city}, {d.state}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Nombre completo
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Su nombre"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Teléfono (WhatsApp)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(346) 555-0100"
                  inputMode="tel"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="mt-5 w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              {submitting ? "Enviando…" : "Ver mi resultado"}
            </button>
          </div>
        )}

        {step > 0 && (
          <button
            type="button"
            onClick={goBack}
            className="mt-4 text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            ← Atrás
          </button>
        )}
      </div>
    </div>
  );
}

function ResultCard({ lead }: { lead: LeadDetailDTO }) {
  const copy = RESULT_COPY[lead.classification];
  const accent =
    lead.classification === "FILTER_A"
      ? "from-emerald-500 to-emerald-600"
      : lead.classification === "FILTER_B"
        ? "from-amber-500 to-amber-600"
        : "from-slate-500 to-slate-600";
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className={`bg-gradient-to-r ${accent} px-6 py-8 text-white`}>
          <h2 className="text-2xl font-bold">{copy.title}</h2>
        </div>
        <div className="px-6 py-6">
          <p className="text-slate-700">{copy.body}</p>
          <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 ring-1 ring-slate-200">
            Hola <span className="font-semibold">{lead.fullName}</span>, revise
            su WhatsApp en{" "}
            <span className="font-mono text-slate-900">{lead.phone}</span> — ya
            le enviamos un mensaje.
          </div>
          <a
            href="/"
            className="mt-6 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            ← Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}
