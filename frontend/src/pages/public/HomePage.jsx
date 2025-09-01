import React, { useEffect, useState } from "react";
import { eventsApi } from "../../services/api.js";
import EventCard from "../../components/common/EventCard.jsx";

export default function HomePage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    eventsApi.latest().then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h2>Najnoviji događaji</h2>
      <div style={{ display: "grid", gap: 12 }}>
        {items.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
    </div>
  );
}