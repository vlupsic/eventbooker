import React from "react";
import { Outlet } from "react-router-dom";
import PublicNav from "../nav/PublicNav.jsx";
import ReactionWidget from "../common/ReactionWidget.jsx";

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNav />
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-6">
          <Outlet />
        </section>
        <aside className="hidden lg:block">
          <div className="card p-4 sticky top-6">
            <ReactionWidget />
          </div>
        </aside>
      </main>
    </div>
  );
}