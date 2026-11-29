import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { eventsApi } from "../../services/events.js";
import EventCard from "../../components/common/EventCard.jsx";
import Pagination from "../../components/common/Pagination.jsx";

export default function CategoryEventsPage() {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get("page") || 1);

  const [data, setData] = useState({ items: [], totalPages: 1 });

  useEffect(() => {
    eventsApi
      .byCategory(categoryId, { page, limit: 10 })
      .then(setData)
      .catch(() => setData({ items: [], totalPages: 1 }));
  }, [categoryId, page]);

  const onChangePage = (p) => setSearchParams({ page: String(p) });

  return (
    <div>
      <h2>Događaji po kategoriji</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {data.items.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
      <Pagination page={page} totalPages={data.totalPages} onChange={onChangePage} />
    </div>
  );
}