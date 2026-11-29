import { useEffect, useState } from 'react';
import { publicApi } from '../../services/public.js';
import EventCard from "../../components/common/EventCard.jsx";

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [err, setErr] = useState(null);

  useEffect(() => {
    publicApi.latest()
      .then(setEvents)
      .catch((e) => setErr(e?.response?.data?.error || e.message));
  }, []);

  return (
    <div>
      <h2>Najnoviji događaji</h2>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {events.map((ev) => (
          <EventCard key={ev.id} event={ev} />
        ))}
      </div>
    </div>
  );
}