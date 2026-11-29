import React, { useState } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";

export default function PublicNav() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const onSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <nav className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-700">EventHub</Link>
        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Početna</NavLink>
          <NavLink to="/trending" className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Najposećeniji</NavLink>
          <NavLink to="/categories" className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Kategorije</NavLink>
        </div>
        <form onSubmit={onSubmit} className="ml-auto flex w-full max-w-md items-center gap-2">
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Pretraga događaja..."
          />
          <button className="btn" type="submit">Traži</button>
        </form>
        <Link to="/login" className="btn-ghost">Prijava</Link>
      </nav>
    </header>
  );
}