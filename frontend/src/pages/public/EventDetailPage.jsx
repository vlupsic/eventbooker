import React, { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import { useParams } from "react-router-dom";
import { commentsApi, eventsApi } from "../../services/api.js";
import TagList from "../../components/common/TagList.jsx";

function getVisitorId() {
  let id = Cookies.get("visitor_id");
  if (!id) {
    id = crypto.randomUUID();
    Cookies.set("visitor_id", id, { expires: 365 });
  }
  return id;
}

export default function EventDetailPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [related, setRelated] = useState([]);
  const [comments, setComments] = useState({ items: [], totalPages: 1, page: 1 });

  // View count: samo jednom po posetiocu
  useEffect(() => {
    const visitorId = getVisitorId();
    const viewedKey = `viewed_event_${eventId}`;
    if (!localStorage.getItem(viewedKey)) {
      eventsApi.view(eventId, visitorId).finally(() => {
        localStorage.setItem(viewedKey, "1");
      });
    }
  }, [eventId]);

  useEffect(() => {
    eventsApi.get(eventId).then(setEvent);
    eventsApi.related(eventId).then(setRelated).catch(() => setRelated([]));
  }, [eventId]);

  const loadComments = (page = 1) =>
    commentsApi
      .list(eventId, { page, limit: 10 })
      .then((res) => setComments({ ...res, page }))
      .catch(() => setComments({ items: [], totalPages: 1, page: 1 }));

  useEffect(() => {
    loadComments(1);
  }, [eventId]);

  const onReactEvent = async (reaction) => {
    const key = `react_event_${eventId}`;
    if (localStorage.getItem(key)) return;
    await eventsApi.like(eventId, reaction);
    localStorage.setItem(key, reaction);
    const fresh = await eventsApi.get(eventId);
    setEvent(fresh);
  };

  const onReactComment = async (commentId, reaction) => {
    const key = `react_comment_${commentId}`;
    if (localStorage.getItem(key)) return;
    await commentsApi.react(eventId, commentId, reaction);
    localStorage.setItem(key, reaction);
    loadComments(comments.page);
  };

  const onAddComment = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const authorName = form.get("authorName");
    const text = form.get("text");
    if (!authorName || !text) return;
    await commentsApi.create(eventId, { authorName, text });
    e.currentTarget.reset();
    loadComments(1);
  };

  const rsvpEnabled = useMemo(() => (event?.maxCapacity ?? 0) > 0, [event]);

  const onRSVP = async () => {
    try {
      await eventsApi.rsvp(eventId);
      const fresh = await eventsApi.get(eventId);
      setEvent(fresh);
      alert("Uspešna prijava!");
    } catch (e) {
      alert(e?.response?.data?.message || "Greška pri prijavi");
    }
  };

  if (!event) return <div>Učitavanje...</div>;

  return (
    <div className="card p-6 space-y-3">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <div className="text-sm text-gray-600 flex flex-wrap gap-x-3 gap-y-1">
        <span>Kreirano: {new Date(event.createdAt).toLocaleString()}</span>
        <span>•</span>
        <span>Održavanje: {new Date(event.scheduledAt).toLocaleString()}</span>
        <span>•</span>
        <span>Lokacija: {event.location}</span>
        <span>•</span>
        <span>Autor: {event.author?.name}</span>
        <span>•</span>
        <span>Kategorija: {event.category?.name}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {(event.tags || []).map((t) => (
          <a key={t} href={`/search?q=${encodeURIComponent("#" + t)}`} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200 transition">
            #{t}
          </a>
        ))}
      </div>

      <p className="mt-2 whitespace-pre-wrap leading-relaxed text-gray-800">
        {event.description}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-sm text-gray-600">Pregledi: {event.views}</span>
        <button onClick={() => onReactEvent("like")} className="btn">👍 {event.likes}</button>
        <button onClick={() => onReactEvent("dislike")} className="btn bg-gray-600 hover:bg-gray-700">👎 {event.dislikes}</button>
        {rsvpEnabled && (
          <button onClick={onRSVP} className="btn bg-emerald-600 hover:bg-emerald-700">
            RSVP ({event?.rsvpCount ?? 0}/{event?.maxCapacity})
          </button>
        )}
      </div>
    </div>
  );
}