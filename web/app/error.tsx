"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <h1 className="text-2xl font-bold">Algo deu errado</h1>
        <p className="mt-2 text-muted">Tivemos um problema inesperado. Tente novamente em instantes.</p>
        <button type="button" onClick={reset} className="btn btn-primary mt-8">Tentar de novo</button>
      </div>
    </main>
  );
}
