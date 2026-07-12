import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/authService";
import { hasRoleAccess } from "@/config/rolePermissions";

function RoleProtectedRoute({ children, requiredRoute }) {
  const navigate = useNavigate();
  const user = authService.getUser();
  const userRole = user?.role;

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      navigate("/login");
      return;
    }

    // Check if user has role access to the route
    if (!hasRoleAccess(userRole, requiredRoute)) {
      navigate("/access-denied");
    }
  }, [userRole, requiredRoute, navigate]);

  // If not authenticated, don't render anything
  if (!authService.isAuthenticated()) {
    return null;
  }

  // If user doesn't have access, don't render anything (will redirect)
  if (!hasRoleAccess(userRole, requiredRoute)) {
    return null;
  }

  return children;
}

export default RoleProtectedRoute;
