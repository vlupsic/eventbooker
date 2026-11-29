import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/useAuth.js";

export default function DashboardNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b bg-white">
      <nav className="container flex items-center gap-4 py-3">
        <Link to="/dashboard/events" className="text-xl font-bold text-indigo-700">EventHub</Link>

        <NavLink to="/dashboard/events" className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Događaji</NavLink>
        <NavLink to="/dashboard/categories" className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Kategorije</NavLink>
        {user?.role === "admin" && (
          <NavLink to="/dashboard/users" className={({ isActive }) => `btn-ghost ${isActive ? "bg-gray-100" : ""}`}>Korisnici</NavLink>
        )}

        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-gray-600">👤 {user?.name}</span>
          <button
            onClick={async () => {
              try {
                await logout();
              } finally {
                navigate("/", { replace: true });
                setTimeout(() => {
                  if (location.pathname !== "/") window.location.replace("/");
                }, 50);
              }
            }}
            className="btn"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}