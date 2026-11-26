import { useState, useEffect } from "react";
import { portfolioApi, ADMIN_AUTH_EVENT } from "../services/api";

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(() => portfolioApi.isAdminAuthenticated());

  useEffect(() => {
    const syncAuth = () => {
      setIsAdmin(portfolioApi.isAdminAuthenticated());
    };
    window.addEventListener(ADMIN_AUTH_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(ADMIN_AUTH_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  return isAdmin;
}
