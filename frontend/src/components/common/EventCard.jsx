import React from "react";
import { Link } from "react-router-dom";

export default function EventCard({ event }) {
  return (
    <article className="card p-4 hover:shadow-md transition">
      <Link to={`/events/${event.id}`} className="text-lg font-semibold text-indigo-700 hover:underline">
        {event.title}
      </Link>
      <div className="mt-1 text-sm text-gray-500">
        {event.category?.name} • Objavljeno: {new Date(event.createdAt).toLocaleDateString()}
      </div>
      <p className="mt-3 text-gray-700">{(event.description || "").slice(0, 160)}...</p>
    </article>
  );
}