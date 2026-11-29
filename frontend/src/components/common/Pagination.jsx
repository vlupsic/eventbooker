import React from "react";

export default function Pagination({ page, totalPages, onChange }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="btn disabled:opacity-50"
      >
        Prethodna
      </button>
      <span className="text-sm text-gray-600">
        Strana <span className="font-semibold">{page}</span> / {totalPages}
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="btn disabled:opacity-50"
      >
        Sledeća
      </button>
    </div>
  );
}