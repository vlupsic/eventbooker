import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useLocation, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      await login(email, password);
      const redirectTo = location.state?.from?.pathname || "/dashboard";
      navigate(redirectTo, { replace: true });
    } catch (e) {
      setErr(e?.response?.data?.message || "Neispravan email ili lozinka");
    }
  };

  return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="card w-full max-w-md p-6">
        <h2 className="text-2xl font-semibold">Prijava</h2>
        <form onSubmit={onSubmit} className="mt-4 grid gap-3">
          <label className="label">Email</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
          <label className="label">Lozinka</label>
          <input className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Lozinka" type="password" required />
          {err && <div className="text-red-600 text-sm">{err}</div>}
          <button type="submit" className="btn mt-2">Prijava</button>
        </form>
      </div>
    </div>
  );
}