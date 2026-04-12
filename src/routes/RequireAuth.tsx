import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from '../hooks/useAuth';
import GetAdminMeAPI from '../api/list/GetAdminMeAPI'

export default function RequireAuth() {
  const { isLogin } = useAuth();
  const location = useLocation();
  if (!isLogin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}