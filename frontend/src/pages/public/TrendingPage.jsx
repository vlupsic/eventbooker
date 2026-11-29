import React, { useEffect, useState } from 'react';
import EventCard from '../../components/common/EventCard.jsx';
import { publicApi } from '../../services/public';

const TrendingPage = () => {
  const [events, setEvents] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);
    publicApi
      .mostViewed()
      .then((items) => {
        if (!cancelled) setEvents(items.slice(0, 10));
      })
      .catch((e) => {
        if (!cancelled) setErr(e?.response?.data?.error || e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div>Učitavanje...</div>;
  if (err) return <div style={{ color: 'red' }}>{err}</div>;

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Najposećeniji događaji</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map(ev => <EventCard key={ev.id} event={ev} />)}
      </div>
    </div>
  );
};

export default TrendingPage;