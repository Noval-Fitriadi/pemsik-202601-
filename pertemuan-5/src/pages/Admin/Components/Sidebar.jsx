import { NavLink } from "react-router-dom";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";

const Sidebar = () => {
  const { user } = useAuthStateContext();

  return (
    <aside className="bg-blue-900 text-white w-64 min-h-screen p-4">
      <div className="mb-6">
        <h1 className="text-xl font-bold">Admin Panel</h1>
      </div>

      <nav className="space-y-2">
        {user?.permission?.includes("dashboard.page") && (
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) =>
              `block px-4 py-2 rounded transition ${
                isActive ? "bg-blue-950 font-semibold" : "hover:bg-blue-800"
              }`
            }
          >
            Dashboard
          </NavLink>
        )}

        {user?.permission?.includes("mahasiswa.page") && (
          <NavLink
            to="/admin/mahasiswa"
            className={({ isActive }) =>
              `block px-4 py-2 rounded transition ${
                isActive ? "bg-blue-950 font-semibold" : "hover:bg-blue-800"
              }`
            }
          >
            Data Mahasiswa
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;