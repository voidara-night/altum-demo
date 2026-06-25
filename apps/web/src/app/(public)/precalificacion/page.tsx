import Link from "next/link";
import { PreQualForm } from "@/components/form/PreQualForm";

export default function PreQualPage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto mb-8 max-w-xl">
        <Link
          href="/"
          className="text-sm font-bold tracking-tight text-brand-700"
        >
          Altum <span className="text-slate-400">Dealership</span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Pre-calificación de financiamiento
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          5 preguntas rápidas. Sus respuestas no afectan su crédito.
        </p>
      </div>
      <PreQualForm />
    </main>
  );
}
