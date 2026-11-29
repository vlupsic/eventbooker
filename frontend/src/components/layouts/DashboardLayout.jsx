import React from "react";
import DashboardNav from "../nav/DashboardNav.jsx";
import {Outlet} from "react-router-dom";


export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <DashboardNav />
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <Outlet />
      </main>
    </div>
  );
}