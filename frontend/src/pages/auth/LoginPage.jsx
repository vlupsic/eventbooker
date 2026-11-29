import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth.js";
import PublicNav from "../../components/nav/PublicNav.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState(null);

  return (
    <>
      <PublicNav />
      <div
        style={{
          minHeight: 'calc(100vh - 64px)',
          display: 'grid',
          placeItems: 'center',
          padding: '32px 16px',
          width: '100%',
        }}
      >
        <div
          className="card"
          style={{
            width: '100%',
            maxWidth: 420,
            padding: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderRadius: 8,
            background: '#fff',
          }}
        >
          <h2 style={{ textAlign: 'center', marginBottom: 16 }}>Prijava</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr(null);
              try {
                await login(form.email, form.password);
                navigate("/dashboard/events");
              } catch (e) {
                setErr(e?.response?.data?.error || "Neuspešna prijava");
              }
            }}
            style={{ display: "grid", gap: 12 }}
          >
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
              style={{ width: '100%' }}
            />
            <input
              type="password"
              placeholder="Lozinka"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              required
              style={{ width: '100%' }}
            />
            {err && <div style={{ color: "red", textAlign: 'center' }}>{err}</div>}
            <button type="submit" className="btn" style={{ width: '100%' }}>
              Prijava
            </button>
          </form>
        </div>
      </div>
    </>
  );
}