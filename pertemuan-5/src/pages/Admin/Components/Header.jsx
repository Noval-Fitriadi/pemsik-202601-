import { useNavigate } from "react-router-dom";
import { confirmLogout } from "@/Utils/Helpers/SwalHelpers";
import { toastSuccess } from "@/Utils/Helpers/ToastHelpers";
import { useAuthStateContext } from "@/Utils/Contexts/AuthContext";
import Button from "@/Pages/Admin/Components/Button";

const Header = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStateContext();

  const toggleProfileMenu = () => {
    const menu = document.getElementById("profileMenu");
    if (menu) menu.classList.toggle("hidden");
  };

  const handleLogout = () => {
    confirmLogout(() => {
      setUser(null);
      toastSuccess("Logout berhasil!");
      navigate("/login");
    });
  };

  return (
    <header className="bg-white shadow-md">
      <div className="flex justify-between items-center px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Mahasiswa</h1>
          <p className="text-sm text-gray-500">
            Login sebagai: <strong className="text-gray-700">{user?.role}</strong>
          </p>
        </div>

        <div className="relative">
          {/* Tombol Profil Bulat Abu-abu */}
          <Button
            onClick={toggleProfileMenu}
            className="w-8 h-8 rounded-full bg-gray-300 focus:outline-none"
          />
          {/* Menu Dropdown */}
          <div
            id="profileMenu"
            className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-2 hidden"
          >
            <a
              href="#"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
            >
              Profile
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;