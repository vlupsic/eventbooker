import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { categoriesApi } from "../../services/categories.js";
import Pagination from "../../components/common/Pagination.jsx";

export default function CategoriesListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") || 1);
  const [data, setData] = useState({ items: [], totalPages: 1 });

  const load = () =>
    categoriesApi
      .list({ page, limit: 10 })
      .then(setData)
      .catch(() => setData({ items: [], totalPages: 1 }));

  useEffect(() => {
    load();
  }, [page]);

  const onDelete = async (id) => {
    if (!confirm("Obrisati kategoriju?")) return;
    try {
      await categoriesApi.remove(id);
      load();
    } catch (e) {
      alert(e?.response?.data?.message || "Brisanje nije dozvoljeno (postoje događaji u ovoj kategoriji).");
    }
  };

  return (
    <div>
      <h2>Kategorije</h2>
      <Link to="/dashboard/categories/new">+ Nova kategorija</Link>
      <table width="100%" cellPadding="8" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>Naziv</th>
            <th>Opis</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.description}</td>
              <td>
                <Link to={`/dashboard/categories/${c.id}/edit`}>Izmeni</Link>{" "}
                <button onClick={() => onDelete(c.id)}>Obriši</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} totalPages={data.totalPages} onChange={(p) => setSearchParams({ page: String(p) })} />
    </div>
  );
}