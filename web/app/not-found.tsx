import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <p className="text-6xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-2xl font-bold">Página não encontrada</h1>
        <p className="mt-2 text-muted">O endereço que você acessou não existe ou foi movido.</p>
        <Link href="/" className="btn btn-primary mt-8">Voltar ao início</Link>
      </div>
    </main>
  );
}
