import { auth } from "@/lib/auth/server";

export default auth.middleware({
  loginUrl: "/auth/sign-in",
});

export const config = {
  matcher: [
    "/la-meva-tapa/:path*",
    "/votar/:path*",
    "/admin/:path*",
    "/projectar/:path*",
  ],
};
