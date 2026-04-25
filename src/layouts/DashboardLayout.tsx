import { type ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-4">
        <h2 className="text-xl font-bold mb-6" style={{ color: "#3548db" }}>
          FlowForge
        </h2>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="bg-white shadow p-4 flex justify-between">
          <div>Welcome, {user?.email}</div>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-3 py-1 rounded"
          >
            Logout
          </button>
        </header>

        {/* Content */}
        <main className="p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}