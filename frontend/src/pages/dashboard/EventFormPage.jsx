import React, { useEffect, useState } from "react";
import { categoriesApi} from "../../services/categories.js";
import { eventsApi} from "../../services/events.js";
import { useNavigate, useParams } from "react-router-dom";

export default function EventFormPage() {
  const { eventId } = useParams();
  const isEdit = Boolean(eventId);
  const [form, setForm] = useState({
    title: "",
    description: "",
    scheduledAt: "",
    location: "",
    categoryId: "",
    tagsInput: "",
    maxCapacity: "",
  });
  const [categories, setCategories] = useState([]);
  const [err, setErr] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    categoriesApi.list({ page: 1, limit: 1000 }).then((res) => setCategories(res.items || res));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    eventsApi.get(eventId).then((ev) =>
      setForm({
        title: ev.title || "",
        description: ev.description || "",
        scheduledAt: ev.scheduledAt ? ev.scheduledAt.slice(0, 16) : "",
        location: ev.location || "",
        categoryId: ev.category?.id || "",
        tagsInput: (ev.tags || []).join(", "),
        maxCapacity: ev.maxCapacity ?? "",
      })
    );
  }, [eventId, isEdit]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(null);
    const payload = {
      title: form.title,
      description: form.description,
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      location: form.location,
      categoryId: form.categoryId,
      tags: form.tagsInput
        .split(/[,\-;#]/)
        .map((t) => t.trim())
        .filter(Boolean),
      maxCapacity: form.maxCapacity === "" ? null : Number(form.maxCapacity),
    };
    try {
      if (isEdit) await eventsApi.update(eventId, payload);
      else await eventsApi.create(payload);
      navigate("/dashboard/events");
    } catch (e) {
      setErr(e?.response?.data?.message || "Greška pri čuvanju događaja");
    }
  };

  return (
    <div>
      <h2>{isEdit ? "Izmeni događaj" : "Novi događaj"}</h2>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 8, maxWidth: 640 }}>
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Naslov" required />
        <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Opis" rows={8} required />
        <input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))} required />
        <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Lokacija" required />
        <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} required>
          <option value="">-- Kategorija --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input value={form.tagsInput} onChange={(e) => setForm((f) => ({ ...f, tagsInput: e.target.value }))} placeholder="Tagovi (odvojeni zarezom, crticom...)" />
        <input type="number" min="0" value={form.maxCapacity} onChange={(e) => setForm((f) => ({ ...f, maxCapacity: e.target.value }))} placeholder="Max kapacitet (opciono)" />
        {err && <div style={{ color: "red" }}>{err}</div>}
        <button type="submit">Sačuvaj</button>
      </form>
    </div>
  );
}