import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { eventsApi } from "../../services/api.js";
import EventCard from "../../components/common/EventCard.jsx";
import Pagination from "../../components/common/Pagination.jsx";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || 1);

  const [data, setData] = useState({ items: [], totalPages: 1 });

  useEffect(() => {
    if (!q) return;
    eventsApi
      .search(q, { page, limit: 10 })
      .then(setData)
      .catch(() => setData({ items: [], totalPages: 1 }));
  }, [q, page]);

  const onChangePage = (p) => setSearchParams({ q, page: String(p) });

  return (
    <div>
      <h2>Pretraga: "{q}"</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {data.items.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
      <Pagination
        page={page}
        totalPages={data.totalPages}
        onChange={onChangePage}
      />
    </div>
  );
}