export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/discover",
    "/discover/:path*",
    "/teams",
    "/teams/:path*",
    "/hackathons",
    "/hackathons/:path*",
    "/talent",
    "/talent/:path*",
    "/community",
    "/community/:path*",
    "/messages",
    "/messages/:path*",
    "/notifications",
    "/notifications/:path*",
    "/settings",
    "/settings/:path*",
    "/profile",
    "/profile/:path*",
    "/onboarding",
    "/onboarding/:path*",
  ],
};
