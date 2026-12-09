import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@geoshop/context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p>Loading...</p>;
  if (!user) {
    return (
      <Navigate
        to="/geoshop/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
