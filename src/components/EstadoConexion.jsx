"use client";

import { useSyncExternalStore } from "react";

function suscribir(callback) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function obtenerEstadoCliente() {
  return navigator.onLine;
}

function obtenerEstadoServidor() {
  return true;
}

export default function EstadoConexion() {
  const enLinea = useSyncExternalStore(
    suscribir,
    obtenerEstadoCliente,
    obtenerEstadoServidor
  );

  if (enLinea) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm p-6 text-center">
      <div className="max-w-sm rounded-2xl border border-green-100 bg-white p-8 shadow-lg">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-3xl">
          🌱
        </div>
        <h2 className="text-xl font-bold text-gray-800">
          En este momento no tienes conexión
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Esperando internet... La página volverá a cargar automáticamente en
          cuanto recuperes la señal.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-green-700">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-green-600" />
          Esperando conexión
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 w-full rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          Reintentar
        </button>
      </div>
    </div>
  );
}