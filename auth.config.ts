import type { NextAuthConfig } from "next-auth";

function isProtectedAdminPath(pathname: string): boolean {
  return (
    pathname === "/meetings/new" ||
    /^\/meetings\/[^/]+\/edit(?:\/|$)/.test(pathname)
  );
}

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;

      if (isProtectedAdminPath(nextUrl.pathname)) {
        return isLoggedIn;
      }

      if (isLoggedIn && nextUrl.pathname === "/login") {
        return Response.redirect(new URL("/meetings", nextUrl));
      }

      return true;
    },
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
} satisfies NextAuthConfig;
