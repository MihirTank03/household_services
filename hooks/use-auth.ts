import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

let authPromise: Promise<Response> | null = null;
let authCache: { isAuthenticated: boolean | null; user: any } | null = null;

export function clearAuthCache() {
  authCache = null;
  authPromise = null;
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(authCache ? authCache.isAuthenticated : null);
  const [user, setUser] = useState<any>(authCache ? authCache.user : null);
  const [loading, setLoading] = useState<boolean>(authCache === null);

  useEffect(() => {
    if (authCache) {
      setIsAuthenticated(authCache.isAuthenticated);
      setUser(authCache.user);
      setLoading(false);
      return;
    }

    const checkAuth = async () => {
      try {
        if (!authPromise) {
          const flaskUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
          authPromise = fetch(`${flaskUrl}/api/auth/check`, {
            credentials: "include",
          });
        }

        const response = await authPromise;
        const clonedResponse = response.clone();

        if (clonedResponse.ok) {
          const data = await clonedResponse.json();
          authCache = { isAuthenticated: true, user: data.user };
          setIsAuthenticated(true);
          setUser(data.user);
        } else {
          authCache = { isAuthenticated: false, user: null };
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        authCache = { isAuthenticated: false, user: null };
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  return { isAuthenticated, user, loading };
}

export function useRequireAuth(redirectUrl: string = "/login") {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && auth.isAuthenticated === false) {
      router.push(redirectUrl);
    }
  }, [auth.isAuthenticated, auth.loading, router, redirectUrl]);

  return auth;
}
