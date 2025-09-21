import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
    if (loading) return null; 
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (user.role !== "admin") {
      return <div style={{ color: 'red', textAlign: 'center', marginTop: '40px' }}>
        <b>Acceso denegado. Solo administradores pueden ver esta página.</b>
      </div>;
    }
  return children;
};

export default ProtectedAdminRoute;
