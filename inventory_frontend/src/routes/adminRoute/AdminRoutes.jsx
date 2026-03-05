import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAdmin from "../../hooks/useAdmin";
import { AuthContext } from "../../providers/AuthProvider";

const AdminRoutes = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const [isAdmin, isAdminLoading] = useAdmin();
  const location = useLocation();

  if (loading || isAdminLoading)
    return (
      <div className="flex justify-center p-10">
        <progress className="progress w-56"></progress>
      </div>
    );

  // লগইন না → login page
  if (!user) return <Navigate to="/" state={{ from: location }} replace />;

  // logged-in কিন্তু admin না → normal dashboard
  if (user && !isAdmin) return <Navigate to="/dashboard/overview" replace />;

  // admin → access granted
  return children;
};

export default AdminRoutes;
