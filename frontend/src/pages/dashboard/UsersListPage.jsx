import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usersApi } from "../../services/users.js";
import Pagination from "../../components/common/Pagination.jsx";

export default function UsersListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") || 1);
  const [data, setData] = useState({ items: [], totalPages: 1 });

  const load = () =>
    usersApi
      .list({ page, limit: 10 })
      .then(setData)
      .catch(() => setData({ items: [], totalPages: 1 }));

  useEffect(() => {
    load();
  }, [page]);

  const onToggle = async (u) => {
    if (u.role === "admin") return;
    if (u.status === "active") await usersApi.deactivate(u.id);
    else await usersApi.activate(u.id);
    load();
  };

  return (
    <div>
      <h2>Korisnici</h2>
      <Link to="/dashboard/users/new">+ Novi korisnik</Link>
      <table width="100%" cellPadding="8" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>Ime</th>
            <th>Prezime</th>
            <th>Email</th>
            <th>Tip</th>
            <th>Status</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((u) => (
            <tr key={u.id}>
              <td>{u.firstName}</td>
              <td>{u.lastName}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.status}</td>
              <td>
                <Link to={`/dashboard/users/${u.id}/edit`}>Izmeni</Link>{" "}
                {u.role !== "admin" && <button onClick={() => onToggle(u)}>{u.status === "active" ? "Deaktiviraj" : "Aktiviraj"}</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} totalPages={data.totalPages} onChange={(p) => setSearchParams({ page: String(p) })} />
    </div>
  );
}