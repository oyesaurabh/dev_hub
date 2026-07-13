"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadingScreen } from "./page-components";
import { axiosService } from "@/services";

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();

  const authRoutes = ["/login", "/signup"];
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isActive = true;

    const checkAuth = async () => {
      try {
        const { status } = await axiosService.isAuth();

        if (!isActive) return;

        setIsAuthenticated(status);

        if (status && isAuthRoute) {
          router.replace("/home");
        } else if (!status && !isAuthRoute) {
          router.replace("/login");
        }
      } catch {
        if (!isActive) return;
        setIsAuthenticated(false);
        if (!isAuthRoute) {
          router.replace("/login");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    checkAuth();
    return () => {
      isActive = false;
    };
  }, [isAuthRoute, router]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // If on auth routes and not authenticated, show auth pages
  if (isAuthRoute && !isAuthenticated) {
    return <>{children}</>;
  }

  // If authenticated, show protected content
  if (isAuthenticated && !isAuthRoute) {
    return <>{children}</>;
  }

  // Fallback: show loading (user is being redirected)
  return <LoadingScreen />;
};

export default AuthGuard;
