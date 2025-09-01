import React from "react";
import { Link } from "react-router-dom";

export default function TagList({ tags = [] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <Link
          key={t}
          to={`/search?q=${encodeURIComponent("#" + t)}`}
          className="text-xs rounded-full bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200 transition"
        >
          #{t}
        </Link>
      ))}
    </div>
  );
}