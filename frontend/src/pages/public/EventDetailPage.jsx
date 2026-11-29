import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { publicApi } from '../../services/public';

const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState({ items: [], totalPages: 1, page: 1 });
  const [err, setErr] = useState(null);
  const [rsvpCount, setRsvpCount] = useState(0);
  const [isRsvped, setIsRsvped] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    setErr(null);
    publicApi
      .details(eventId)
      .then(setEvent)
      .catch((e) => setErr(e?.response?.data?.error || e.message));

    publicApi
      .related(eventId)
      .then(setRelated)
      .catch(() => setRelated([]));
  }, [eventId]);

  const loadComments = (page = 1) =>
    publicApi
      .comments(eventId, { page, limit: 10 })
      .then((res) => setComments({ ...res, page }))
      .catch(() => setComments({ items: [], totalPages: 1, page: 1 }));

  useEffect(() => {
    if (!eventId) return;
    loadComments(1);
  }, [eventId]);

  const onReactEvent = async (reaction) => {
    const key = `react_event_${eventId}`;
    if (localStorage.getItem(key)) return;
    await publicApi.reactEvent(eventId, reaction);
    localStorage.setItem(key, reaction);
    const fresh = await publicApi.details(eventId);
    setEvent(fresh);
  };

  const onReactComment = async (commentId, reaction) => {
    const key = `react_comment_${commentId}`;
    if (localStorage.getItem(key)) return;
    await publicApi.reactComment(commentId, reaction);
    localStorage.setItem(key, reaction);
    loadComments(comments.page);
  };

  const adaptComment = (c = {}) => ({
    id: c.id,
    authorName: c.authorName || c.author_name || '',
    text: c.text || '',
    createdAt: c.createdAt || c.created_at || new Date().toISOString(),
    likes: c.likes ?? 0,
    dislikes: c.dislikes ?? 0,
  });

  useEffect(() => {
    let cancelled = false;
    if (!eventId) return;
    publicApi
      .rsvpCount(eventId)
      .then((cnt) => {
        if (!cancelled) setRsvpCount(cnt);
      })
      .catch(() => {});
    const key = `rsvp_event_${eventId}`;
    setIsRsvped(!!localStorage.getItem(key));

    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const handleRsvp = async () => {
    if (isRsvped) return;
    try {
      const res = await publicApi.rsvp(eventId);
      if (res?.ok) {
        setRsvpCount(res.count);
        setIsRsvped(true);
        localStorage.setItem(`rsvp_event_${eventId}`, '1');
        alert('Uspešno ste rezervisali mesto!');
      }
    } catch (e) {
      const msg = e?.response?.data?.error || e.message || 'Greška pri prijavi';
      if (e?.response?.status === 409) {
        setIsRsvped(true);
        localStorage.setItem(`rsvp_event_${eventId}`, '1');
        alert('Već ste rezervisali mesto za ovaj događaj.');
      } else {
        alert(msg);
      }
    }
  };

  const onAddComment = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const form = new FormData(e.currentTarget);
    const authorName = String(form.get('authorName') || '').trim();
    const text = String(form.get('text') || '').trim();
    if (!authorName || !text) return;
    setSubmitting(true);
    try {
      const created = await publicApi.addComment(eventId, { authorName, text });
      const newComment = adaptComment(created);
      setComments((prev) => ({
        ...prev,
        items: [newComment, ...(prev.items || [])],
        total: (prev.total || 0) + 1,
      }));
      e.currentTarget.reset();
    } catch (e2) {
    } finally {
      setSubmitting(false);
    }
  };

  const rsvpEnabled = useMemo(() => (event?.maxCapacity ?? 0) > 0, [event]);

  if (err) return <div style={{ color: 'red' }}>{err}</div>;
  if (!event) return <div>Učitavanje...</div>;

  const occurs = event.scheduledAt || event.occursAt;
  const authorDisplay = event.author?.name || event.authorName || '';
  const categoryDisplay = event.category?.name || event.categoryName || '';

  return (
    <div className="card p-6 space-y-3">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <div className="text-sm text-gray-600 flex flex-wrap gap-x-3 gap-y-1">
        <span>Kreirano: {event.createdAt ? new Date(event.createdAt).toLocaleString() : '-'}</span>
        <span>•</span>
        <span>Održavanje: {occurs ? new Date(occurs).toLocaleString() : '-'}</span>
        <span>•</span>
        <span>Lokacija: {event.location}</span>
        <span>•</span>
        <span>Autor: {authorDisplay || '-'}</span>
        <span>•</span>
        <span>Kategorija: {categoryDisplay || '-'}</span>
      </div>
        <div className="card p-6 space-y-3">
    
            <div className="flex flex-wrap gap-2">
                {(event.tags || []).map((t) => (
                    <Link
                        key={t}
                        to={`/search?tag=${encodeURIComponent(t)}`}
                        className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200 transition"
                    >
                        #{t}
                    </Link>
                ))}
            </div>
        </div>


        <p className="mt-2 whitespace-pre-wrap leading-relaxed text-gray-800">{event.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-600">Pregledi: {event.views}</span>
        <button onClick={() => onReactEvent('like')} className="btn">
          👍 {event.likes}
        </button>
        <button onClick={() => onReactEvent('dislike')} className="btn bg-gray-600 hover:bg-gray-700">
          👎 {event.dislikes}
        </button>
        {rsvpEnabled && (
          <button
            onClick={handleRsvp}
            disabled={isRsvped}
            className={`btn ${isRsvped ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'}`}
            title={isRsvped ? 'Već ste rezervisali' : 'Rezerviši mesto'}
          >
            {isRsvped ? 'RSVP-ovano' : 'RSVP'} ({rsvpCount}/{event?.maxCapacity})
          </button>
        )}
      </div>

      <section className="mt-6">
        <h3 className="font-semibold mb-2">Komentari</h3>
        <form onSubmit={onAddComment} style={{ display: 'grid', gap: 8, maxWidth: 480 }}>
          <input name="authorName" placeholder="Vaše ime" />
          <textarea name="text" placeholder="Komentar" rows={3} />
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Slanje...' : 'Pošalji'}
          </button>
        </form>
        <ul className="mt-4" style={{ display: 'grid', gap: 8 }}>
          {(comments.items || []).map((c) => (
            <li key={c.id} className="border rounded p-3">
              <div className="text-sm text-gray-600">
                {c.authorName} • {new Date(c.createdAt).toLocaleString()}
              </div>
              <div className="mt-1">{c.text}</div>
              <div className="mt-2 flex items-center gap-2">
                <button onClick={() => onReactComment(c.id, 'like')} className="btn btn-sm">
                  👍 {c.likes}
                </button>
                <button onClick={() => onReactComment(c.id, 'dislike')} className="btn btn-sm bg-gray-600 hover:bg-gray-700">
                  👎 {c.dislikes}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section className="mt-6">
          <h3 className="font-semibold mb-2">Pročitaj još...</h3>
          <ul style={{ display: 'grid', gap: 6 }}>
            {related.map((e) => (
              <li key={e.id}>
                <Link
                  to={`/events/${e.id}`}
                  className="text-blue-600 hover:text-blue-700 hover:underline"
                >
                  {e.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default EventDetailPage;