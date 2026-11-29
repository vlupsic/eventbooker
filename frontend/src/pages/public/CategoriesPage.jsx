import React, { useEffect, useState } from "react";
import { publicApi } from "../../services/public.js";
import { Link } from "react-router-dom";

export default function CategoriesPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    publicApi.categories()
      .then((arr) => setItems(arr || []))
      .catch(() => setItems([]));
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