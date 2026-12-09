"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [usuario, setUsuario] = useState(null);
  const [esAdmin, setEsAdmin] = useState(false);

  useEffect(() => {
    async function verificarRol(user) {
      setUsuario(user ?? null);

      if (!user) {
        setEsAdmin(false);
        return;
      }

      const { data: perfil } = await supabase
        .from("perfiles")
        .select("rol")
        .eq("id", user.id)
        .single();

      setEsAdmin(perfil?.rol === "admin");
    }

    // Revisar si ya hay una sesión activa al cargar
    supabase.auth.getUser().then(({ data: { user } }) => {
      verificarRol(user);
    });

    // Actualizar automáticamente cuando el usuario inicia o cierra sesión
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      verificarRol(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const router = useRouter();

  async function cerrarSesion() {
  await supabase.auth.signOut();
  router.push("/");
  router.refresh();
}

  return (
    <nav className="bg-green-700 text-white p-4 flex flex-wrap items-center justify-between gap-2">
      <Link href="/" className="font-bold text-4xl">
        MyPlantCare
      </Link>
      <div className="flex flex-wrap items-center gap-4 text-lg">
        <Link href="/plantas">Plantas</Link>
        <Link href="/diagnostico">Diagnóstico</Link>
        <Link href="/calendario">Calendario</Link>
        <Link href="/mis-plantas">Mis plantas</Link>

        {esAdmin && (
          <Link
            href="/admin"
            className="rounded-lg bg-green-900/60 px-3 py-1 text-base font-semibold transition hover:bg-green-900"
          >
            Admin
          </Link>
        )}

        {usuario ? (
          <button
            onClick={cerrarSesion}
            className="rounded-lg bg-white/15 px-3 py-1 text-base font-semibold transition hover:bg-white/25"
          >
            Cerrar sesión
          </button>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-white px-3 py-1 text-base font-semibold text-green-900 transition hover:bg-green-100"
          >
            Iniciar sesión
          </Link>
        )}
      </div>
    </nav>
  );
}