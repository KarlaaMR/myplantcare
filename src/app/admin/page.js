"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const SEMANAS = ["Semana 1", "Semana 2", "Semana 3", "Semana 4"];

const OPCIONES_LUZ = ["bajo", "medio", "alto"];
const OPCIONES_RIEGO = ["bajo", "moderado", "alto"];

const ESTADO_INICIAL = {
  nombre: "",
  imagen: "",
  luz: OPCIONES_LUZ[0],
  luz_detalle: "",
  riego: OPCIONES_RIEGO[0],
  riego_dias: "",
  sustrato: "",
  dificultad: "Fácil",
  pet_friendly: false,
  descripcion: "",
  meses_siembra: [],
  semanas_siembra: [],
};



export default function AdminPage() {
  const router = useRouter();
  const [cargando, setCargando] = useState(true);
  const [autorizado, setAutorizado] = useState(false);
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    async function verificarAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: perfil, error } = await supabase
        .from("perfiles")
        .select("rol")
        .eq("id", user.id)
        .single();

      if (error || perfil?.rol !== "admin") {
        router.replace("/");
        return;
      }

      setAutorizado(true);
      setCargando(false);
    }

    verificarAdmin();
  }, [router]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleArrayItem = (campo, valor) => {
    setForm((prev) => {
      const existe = prev[campo].includes(valor);
      return {
        ...prev,
        [campo]: existe
          ? prev[campo].filter((item) => item !== valor)
          : [...prev[campo], valor],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setMensaje(null);

    const payload = {
      nombre: form.nombre.trim(),
      imagen: form.imagen.trim(),
      luz: form.luz.trim(),
      luz_detalle: form.luz_detalle.trim(),
      riego: form.riego.trim(),
      riego_dias: form.riego_dias ? parseInt(form.riego_dias, 10) : null,
      sustrato: form.sustrato.trim(),
      dificultad: form.dificultad,
      pet_friendly: form.pet_friendly,
      descripcion: form.descripcion.trim(),
      meses_siembra: form.meses_siembra,
      semanas_siembra: form.semanas_siembra,
    };

    const { error } = await supabase.from("plantas").insert([payload]);

    if (error) {
      setMensaje({ tipo: "error", texto: `Error al guardar: ${error.message}` });
    } else {
      setMensaje({ tipo: "ok", texto: "Planta añadida correctamente." });
      setForm(ESTADO_INICIAL);
      router.refresh();
    }

    setEnviando(false);
  };

  if (cargando) {
    return (
      <div className="py-20 text-center text-gray-500">
        Verificando permisos...
      </div>
    );
  }

  if (!autorizado) return null;

  return (
    <section className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Panel de Administración</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-white p-6 rounded-2xl shadow border text-gray-900"
      >
        {/* Nombre e Imagen */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre *</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Ej. Monstera Deliciosa"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Ruta o URL de imagen
            </label>
            <input
              type="text"
              name="imagen"
              value={form.imagen}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Ej. https://ejemplo.com/monstera.jpg"
            />
          </div>
        </div>

        {/* Luz */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Luz</label>
            <select
      name="luz"
      value={form.luz}
      onChange={handleChange}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-900"
    >
      {OPCIONES_LUZ.map((opcion) => (
        <option key={opcion} value={opcion}>
          {opcion}
        </option>
      ))}
    </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Detalle de luz
            </label>
            <input
              type="text"
              name="luz_detalle"
              value={form.luz_detalle}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Ej. Evitar sol directo al mediodía"
            />
          </div>
        </div>

        {/* Riego */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Riego</label>
            <select
      name="riego"
      value={form.riego}
      onChange={handleChange}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-900"
    >
      {OPCIONES_RIEGO.map((opcion) => (
        <option key={opcion} value={opcion}>
          {opcion}
        </option>
      ))}
    </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Cada cuántos días regar
            </label>
            <input
              type="number"
              name="riego_dias"
              min="1"
              value={form.riego_dias}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Ej. 7"
            />
          </div>
        </div>

        {/* Sustrato y Dificultad */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Sustrato</label>
            <input
              type="text"
              name="sustrato"
              value={form.sustrato}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Ej. Aireado con perlita y fibra de coco"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Dificultad</label>
            <select
              name="dificultad"
              value={form.dificultad}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2 bg-white"
            >
              <option value="Fácil">Fácil</option>
              <option value="Media">Media</option>
              <option value="Difícil">Difícil</option>
            </select>
          </div>
        </div>

        {/* Pet friendly */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            name="pet_friendly"
            checked={form.pet_friendly}
            onChange={handleChange}
            className="w-4 h-4 accent-green-700"
          />
          <span className="text-sm font-medium">Es segura para mascotas (Pet Friendly)</span>
        </label>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium mb-1">Descripción</label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            rows={3}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Cuidados generales y características..."
          />
        </div>

        {/* Meses de siembra */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Meses de siembra
          </label>
          <div className="flex flex-wrap gap-2">
            {MESES.map((mes) => {
              const activo = form.meses_siembra.includes(mes);
              return (
                <button
                  key={mes}
                  type="button"
                  onClick={() => toggleArrayItem("meses_siembra", mes)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    activo
                      ? "bg-green-700 text-white border-green-700"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {mes}
                </button>
              );
            })}
          </div>
        </div>

        {/* Semanas de siembra */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Semanas de siembra
          </label>
          <div className="flex flex-wrap gap-2">
            {SEMANAS.map((semana) => {
              const activo = form.semanas_siembra.includes(semana);
              return (
                <button
                  key={semana}
                  type="button"
                  onClick={() => toggleArrayItem("semanas_siembra", semana)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    activo
                      ? "bg-green-700 text-white border-green-700"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {semana}
                </button>
              );
            })}
          </div>
        </div>

        {mensaje && (
          <p
            className={`text-sm p-3 rounded-lg ${
              mensaje.tipo === "ok"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {mensaje.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full bg-green-700 hover:bg-green-800 text-white font-medium py-2.5 rounded-lg disabled:opacity-50"
        >
          {enviando ? "Guardando..." : "Añadir planta"}
        </button>
      </form>
    </section>
  );
}