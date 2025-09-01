import React, { useEffect, useState } from "react";
import { categoriesApi } from "../../services/api.js";
import { Link } from "react-router-dom";

export default function CategoriesPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    categoriesApi.list().then((res) => setItems(res.items || res)).catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h2>Kategorije</h2>
      <ul>
        {items.map((c) => (
          <li key={c.id}>
            <Link to={`/categories/${c.id}`}>{c.name}</Link> — {c.description}
          </li>
        ))}
      </ul>
    </div>
  );
}