import React, { useEffect, useState } from "react";
import { publicApi } from "../../services/public.js";
import { Link } from "react-router-dom";

export default function ReactionWidget() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    publicApi.mostReacted().then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Najviše reakcija</h3>
      <ul className="space-y-2">
        {items.map((ev) => (
          <li key={ev.id} className="flex flex-col">
            <Link to={`/events/${ev.id}`} className="text-indigo-700 hover:underline">
              {ev.title}
            </Link>
            <span className="text-xs text-gray-500">Reakcije: {ev.reactions}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}