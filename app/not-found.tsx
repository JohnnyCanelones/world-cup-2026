import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-black uppercase text-neon-400">404</p>
        <h1 className="mt-2 text-3xl font-black text-white">Página no encontrada</h1>
        <Link className="mt-5 inline-flex font-bold text-neon-400" href="/">
          Volver a predicciones
        </Link>
      </div>
    </main>
  );
}
