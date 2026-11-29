import React, { useEffect, useState } from "react";
import { usersApi } from "../../services/users.js";
import { useNavigate, useParams } from "react-router-dom";

export default function UserForm() {
  const { userId } = useParams();
  const isEdit = Boolean(userId);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "event_creator",
    password: "",
    passwordConfirm: "",
  });
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isEdit) return;
    usersApi.get(userId).then((u) =>
      setForm({
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: u.role,
        password: "",
        passwordConfirm: "",
      })
    );
  }, [userId, isEdit]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      if (!isEdit && form.password !== form.passwordConfirm) {
        setErr("Lozinke se ne poklapaju");
        return;
      }
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        role: form.role,
        ...(isEdit ? {} : { password: form.password }),
      };
      if (isEdit) await usersApi.update(userId, payload);
      else await usersApi.create(payload);
      navigate("/dashboard/users");
    } catch (e) {
      setErr(e?.response?.data?.message || "Greška pri čuvanju");
    }
  };

  return (
    <div>
      <h2>{isEdit ? "Izmeni korisnika" : "Novi korisnik"}</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, maxWidth: 480 }}>
        <input value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} placeholder="Ime" required />
        <input value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} placeholder="Prezime" required />
        <input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="Email" type="email" required />
        <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
          <option value="event_creator">event creator</option>
          <option value="admin">admin</option>
        </select>
        {!isEdit && (
          <>
            <input value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Lozinka" type="password" required />
            <input value={form.passwordConfirm} onChange={(e) => setForm((f) => ({ ...f, passwordConfirm: e.target.value }))} placeholder="Potvrda lozinke" type="password" required />
          </>
        )}
        {err && <div style={{ color: "red" }}>{err}</div>}
        <button type="submit">Sačuvaj</button>
      </form>
    </div>
  );
}