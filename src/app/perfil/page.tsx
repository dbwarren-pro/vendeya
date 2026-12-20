
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function PerfilPage() {
 const [nombre, setNombre] = useState("");
const [whatsapp, setWhatsapp] = useState("");
const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
       .select("whatsapp, nombre")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (error) {
        setMessage("Error al cargar el perfil: " + error.message);
      } else if (data) {
  setWhatsapp(data.whatsapp ?? "");
  setNombre(data.nombre ?? "");
}
      setLoading(false);
    }

    loadProfile();
  }, []);

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      window.location.href = "/login";
      return;
    }

    const cleanNumber = whatsapp.replace(/\D/g, "");

    if (cleanNumber.length < 8 || cleanNumber.length > 15) {
      setMessage("Escribe un número válido con código de país.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .upsert({
  id: authData.user.id,
  nombre: nombre.trim(),
  whatsapp: cleanNumber,
});

    setSaving(false);

    if (error) {
      setMessage("Error al guardar: " + error.message);
      return;
    }

    setMessage("¡Tu número de WhatsApp se guardó correctamente!");
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 shadow">
        <button
          onClick={() => {
            window.location.href = "/";
          }}
          className="mb-6 rounded-lg bg-blue-950 px-5 py-3 font-bold text-white"
        >
          ← Volver a VendeYa
        </button>

        <h1 className="mb-3 text-3xl font-black text-blue-950">
          Mi perfil de vendedor
        </h1>

        <p className="mb-6 text-gray-600">
          Registra tu WhatsApp para que los compradores puedan contactarte
          por tus productos.
        </p>

        {loading ? (
          <p>Cargando perfil...</p>
        ) : (
          <form onSubmit={saveProfile}>
            <label className="mb-2 block font-semibold">
  Tu nombre
</label>

<input
  type="text"
  value={nombre}
  onChange={(e) => setNombre(e.target.value)}
  placeholder="Ej. Juan Pérez"
  maxLength={60}
  className="mb-4 w-full rounded-lg border p-3"
  required
/>
            <label className="mb-2 block font-semibold">
              Número de WhatsApp con código de país
            </label>

            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Ej. 50761234567"
              className="mb-4 w-full rounded-lg border p-3"
              required
            />

            <p className="mb-5 text-sm text-gray-500">
              Ejemplo para Panamá: 507 seguido de tu número, sin el signo +.
            </p>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-yellow-400 py-3 font-bold text-blue-950 hover:bg-yellow-300 disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar WhatsApp"}
            </button>

            {message && (
              <p className="mt-4 text-sm text-blue-950">
                {message}
              </p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
