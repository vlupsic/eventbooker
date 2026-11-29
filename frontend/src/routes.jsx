import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PublicLayout from "./components/layouts/PublicLayout.jsx";
import DashboardLayout from "./components/layouts/DashboardLayout.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import HomePage from "./pages/public/HomePage.jsx";
import TrendingPage from "./pages/public/TrendingPage.jsx";
import CategoriesPage from "./pages/public/CategoriesPage.jsx";
import CategoryEventsPage from "./pages/public/CategoryEventsPage.jsx";
import SearchPage from "./pages/public/SearchPage.jsx";
import EventDetailPage from "./pages/public/EventDetailPage.jsx";
import CategoriesListPage from "./pages/dashboard/CategoriesListPage.jsx";
import CategoryForm from "./pages/dashboard/CategoryForm.jsx";
import EventsListPage from "./pages/dashboard/EventsListPage.jsx";
import EventFormPage from "./pages/dashboard/EventFormPage.jsx";
import UsersListPage from "./pages/dashboard/UsersListPage.jsx";
import UserForm from "./pages/dashboard/UserForm.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/trending" element={<TrendingPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:categoryId" element={<CategoryEventsPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/events/:eventId" element={<EventDetailPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "event_creator"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="events" replace />} />

        <Route path="categories" element={<CategoriesListPage />} />
        <Route path="categories/new" element={<CategoryForm />} />
        <Route path="categories/:categoryId/edit" element={<CategoryForm />} />

        <Route path="events" element={<EventsListPage />} />
        <Route path="events/new" element={<EventFormPage />} />
        <Route path="events/:eventId/edit" element={<EventFormPage />} />

        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users/new"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="users/:userId/edit"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserForm />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}