import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../providers/AuthProvider";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return <progress className="progress w-56"></progress>;

  // লগইন না থাকলে login page এ redirect
  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

//   if (!user) {
//   return <Navigate to="/login" state={{ from: location }} replace />;
// }

  return children;
};

export default PrivateRoute;
