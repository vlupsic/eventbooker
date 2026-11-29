import React, { useEffect, useState } from "react";
import { categoriesApi } from "../../services/categories.js";
import { useNavigate, useParams } from "react-router-dom";

export default function CategoryForm() {
  const { categoryId } = useParams();
  const isEdit = Boolean(categoryId);
  const [form, setForm] = useState({ name: "", description: "" });
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isEdit) {
      categoriesApi.get(categoryId).then((c) => setForm({ name: c.name, description: c.description }));
    }
  }, [categoryId, isEdit]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      if (isEdit) await categoriesApi.update(categoryId, form);
      else await categoriesApi.create(form);
      navigate("/dashboard/categories");
    } catch (e) {
      setErr(e?.response?.data?.message || "Greška pri čuvanju");
    }
  };

  return (
    <div>
      <h2>{isEdit ? "Izmeni kategoriju" : "Nova kategorija"}</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, maxWidth: 480 }}>
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="Naziv"
          required
        />
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Opis"
          required
        />
        {err && <div style={{ color: "red" }}>{err}</div>}
        <button type="submit">Sačuvaj</button>
      </form>
    </div>
  );
}