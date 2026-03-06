import { Navigate } from "react-router-dom";

function RoleGuard({ requiredRole, children }) {
  const token = localStorage.getItem("access");
  
  if (!token) return <Navigate to="/login" replace />;
  
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const role = payload.role || payload.user_role || "";
    if (role !== requiredRole) return <Navigate to="/login" replace />;
  } catch {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RoleGuard;