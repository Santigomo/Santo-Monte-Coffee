"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { guardarToken } from "@/lib/admin-api";

export default function Login() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    const res = await fetch("/api/admin-auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const datos = await res.json().catch(() => ({}));
    setEnviando(false);
    if (!res.ok) return setError(datos.message ?? "No se pudo entrar.");
    guardarToken(datos.token);
    router.replace("/admin");
  }

  return (
    <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", background: "var(--verde)", padding: "1.2rem" }}>
      <form onSubmit={entrar} className="adm-form adm-tarjeta" style={{ width: "min(100%, 380px)" }}>
        <img src="/marca/logo-vertical-oscuro.svg" alt="Santo Monte" width={160} height={114} style={{ margin: "0 auto 0.5rem" }} />
        <label className="adm-campo">
          <span>Contraseña del panel</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
        </label>
        {error && <p className="adm-mensaje adm-mensaje--error" role="alert">{error}</p>}
        <button className="boton" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
