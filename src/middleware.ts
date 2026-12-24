import { defineMiddleware } from "astro:middleware";
import { AUTH_COOKIE_NAME, isTokenValid } from "./utils/auth";

export const onRequest = defineMiddleware((context, next) => {
  const pathname = context.url.pathname.toLowerCase();
  const isDashboardRoute =
    pathname === "/admin/dashboard" || pathname.startsWith("/admin/dashboard/");

  if (isDashboardRoute) {
    const token = context.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!isTokenValid(token)) {
      context.cookies.delete(AUTH_COOKIE_NAME, { path: "/" });
      return context.redirect("/admin/login");
    }
  }

  return next();
});
