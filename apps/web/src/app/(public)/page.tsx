import Link from "next/link";

const FEATURES = [
  {
    title: "Sin crédito, no hay problema",
    body: "Trabajamos con ITIN, Matrícula Consular y crédito nuevo. Hay opciones para usted.",
  },
  {
    title: "Respuesta en minutos",
    body: "Conteste 5 preguntas y le escribimos por WhatsApp con su resultado.",
  },
  {
    title: "Dos ubicaciones",
    body: "Houston, TX y Wheeling, IL — listos para ayudarle a manejar hoy.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <span className="text-lg font-bold tracking-tight text-brand-700">
          Altum <span className="text-slate-400">Dealership</span>
        </span>
        <Link
          href="/login"
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          Acceso equipo BDC →
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-10 sm:pt-20">
        <div className="max-w-2xl">
          <p className="mb-3 inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">
            Financiamiento para la comunidad hispana
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Maneje su próximo carro,{" "}
            <span className="text-brand-600">aunque no tenga crédito</span>.
          </h1>
          <p className="mt-5 text-lg text-slate-600">
            Pre-califíquese en menos de 2 minutos. Sin compromiso y sin afectar
            su crédito. Un asesor lo contacta por WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/precalificacion"
              className="rounded-xl bg-brand-500 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-brand-600"
            >
              Empezar mi pre-calificación
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <h3 className="font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
