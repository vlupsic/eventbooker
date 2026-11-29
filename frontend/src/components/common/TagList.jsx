import React from "react";
import { Link } from "react-router-dom";

const TagList = ({ tags = [] }) => {
  const list = Array.isArray(tags) ? tags : [];
  if (!list.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {list.map((t) => (
        <Link
          key={t}
          to={`/search?tag=${encodeURIComponent(t)}`}
          className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 hover:bg-gray-200 transition"
        >
          #{t}
        </Link>
      ))}
    </div>
  );
};

export default TagList;