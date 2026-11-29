import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { eventsApi } from "../../services/events.js";
import Pagination from "../../components/common/Pagination.jsx";

export default function EventsListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") || 1);
  const [data, setData] = useState({ items: [], totalPages: 1 });

  useEffect(() => {
    eventsApi
      .list({ page, limit: 10, sort: "-createdAt" })
      .then(setData)
      .catch(() => setData({ items: [], totalPages: 1 }));
  }, [page]);

  const onDelete = async (id) => {
    if (!confirm("Obrisati događaj i sve njegove komentare?")) return;
    await eventsApi.remove(id);
    const res = await eventsApi.list({ page, limit: 10, sort: "-createdAt" });
    setData(res);
  };

  return (
    <div>
      <h2>Događaji</h2>
      <Link to="/dashboard/events/new">+ Novi događaj</Link>
      <table width="100%" cellPadding="8" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>Naslov</th>
            <th>Autor</th>
            <th>Kreiran</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((ev) => (
            <tr key={ev.id}>
              <td>
                <a href={`/events/${ev.id}`} target="_blank" rel="noreferrer">{ev.title}</a>
              </td>
              <td>{ev.author?.name}</td>
              <td>{new Date(ev.createdAt).toLocaleString()}</td>
              <td>
                <Link to={`/dashboard/events/${ev.id}/edit`}>Izmeni</Link>{" "}
                <button onClick={() => onDelete(ev.id)}>Obriši</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} totalPages={data.totalPages} onChange={(p) => setSearchParams({ page: String(p) })} />
    </div>
  );
}