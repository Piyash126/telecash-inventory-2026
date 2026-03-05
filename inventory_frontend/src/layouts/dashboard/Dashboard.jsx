import { useQueryClient } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import {
  FaBars,
  FaChevronRight,
  FaClipboardList,
  FaCogs,
  FaHome,
  FaPhoneAlt,
  FaSignInAlt,
  FaSignOutAlt,
  FaTimes,
  FaUserCog,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";
import { FaCompassDrafting } from "react-icons/fa6";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import useAdmin from "../../hooks/useAdmin";
import useAssets from "../../hooks/useAssets";
import { AuthContext } from "../../providers/AuthProvider";

const Dashboard = () => {
  const { user, logOut } = useContext(AuthContext);
  const [assets] = useAssets();
  const [isAdmin] = useAdmin();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // UI states
  const [showSplash, setShowSplash] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(null);

  // Splash
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Group categories
  const groupedCategories = assets.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = new Set();
    acc[item.category].add(item.subcategory);
    return acc;
  }, {});
  const categories = Object.keys(groupedCategories);

  // Logout
  const handleLogout = () => {
    logOut()
      .then(() => {
        queryClient.clear();
        navigate("/");
      })
      .catch(() => navigate("/"));
  };

  // Close menus on navigation
  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
    setIsOpen(false);
  };

  if (showSplash) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white">
        <h1 className="text-5xl font-extrabold mb-3">🏦 Telecash</h1>
        <p className="text-2xl font-semibold">Welcome to Inventory</p>
      </div>
    );
  }

  // ================= Sidebar Content =================
  const SidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <h2 className="text-2xl font-bold text-center mb-6 shrink-0">
        🏦 Telecash Assets
      </h2>

      {/* Scrollable menu */}
      <nav className="flex-1 overflow-y-auto pr-1">
        <ul className="menu space-y-1">
          <li>
            <NavLink to="/dashboard/overview" onClick={handleNavClick}>
              <FaHome /> Dashboard Overview
            </NavLink>
          </li>

          {isAdmin ? (
            <>
              <li>
                <NavLink
                  to="/dashboard/category-manage"
                  onClick={handleNavClick}
                >
                  <FaClipboardList /> Category Manage
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/dashboard/subcategory-manage"
                  onClick={handleNavClick}
                >
                  <FaClipboardList /> Subcategory Manage
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/brand-manage" onClick={handleNavClick}>
                  <FaClipboardList /> Brand Manage
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/assets-manage" onClick={handleNavClick}>
                  <FaCompassDrafting /> Assets Manage
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/dashboard/purchaseManage"
                  onClick={handleNavClick}
                >
                  <FaUsers /> Purchase Manage
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/dashboard/assetsRequestHandle"
                  onClick={handleNavClick}
                >
                  <FaCompassDrafting /> Assets Request
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/vendor-manage" onClick={handleNavClick}>
                  <FaCompassDrafting /> Vendor Manage
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/user-manage" onClick={handleNavClick}>
                  <FaUserCog /> User Manage
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard/userList" onClick={handleNavClick}>
                  <FaUserPlus /> User List
                </NavLink>
              </li>
            </>
          ) : (
            <>
              <li>
                <NavLink
                  to="/dashboard/my-assets-requests"
                  onClick={handleNavClick}
                >
                  <FaCompassDrafting /> My Assets
                </NavLink>
              </li>

              <li>
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center gap-2 w-full"
                >
                  <FaClipboardList /> Asset Categories
                </button>

                {isOpen && (
                  <ul className="ml-4 mt-1 space-y-1">
                    {categories.map((cat) => (
                      <li key={cat}>
                        <div className="flex items-center gap-1 font-semibold">
                          {cat} <FaChevronRight size={12} />
                        </div>
                        <ul className="ml-3">
                          {[...groupedCategories[cat]].map((sub) => (
                            <li key={sub}>
                              <NavLink
                                to={`/dashboard/categories/${cat}/${sub}`}
                                onClick={handleNavClick}
                              >
                                {sub}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li>
                <NavLink to="/dashboard/myProfile" onClick={handleNavClick}>
                  <FaCompassDrafting /> My Profile
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/dashboard/assetReplacementRequest"
                  onClick={handleNavClick}
                >
                  <FaCompassDrafting /> Asset Replacement
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/dashboard/assetAccountability"
                  onClick={handleNavClick}
                >
                  <FaUsers /> Asset Accountability
                </NavLink>
              </li>
            </>
          )}

          <li>
            <NavLink to="/dashboard/settings" onClick={handleNavClick}>
              <FaCogs /> Settings
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/contact" onClick={handleNavClick}>
              <FaPhoneAlt /> Contact
            </NavLink>
          </li>
        </ul>
      </nav>

      {/* Bottom action */}
      <div className="pt-4 mt-4 border-t border-white/30 shrink-0">
        {user ? (
          <button onClick={handleLogout} className="btn btn-error w-full">
            <FaSignOutAlt /> Logout
          </button>
        ) : (
          <Link to="/" className="btn btn-primary w-full">
            <FaSignInAlt /> Login
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white p-4">
        {SidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white flex items-center px-4 z-50">
        <button onClick={() => setIsMobileMenuOpen(true)}>
          <FaBars size={22} />
        </button>
        <h2 className="ml-4 font-bold">Telecash Assets</h2>
      </div>

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          <aside className="fixed top-0 left-0 w-64 h-screen bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white p-4 z-50">
            <button
              className="absolute top-4 right-4"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FaTimes size={22} />
            </button>
            {SidebarContent}
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className="flex-1 p-6 mt-14 lg:mt-0 bg-white overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;
