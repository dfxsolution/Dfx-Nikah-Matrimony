import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      // Real Supabase Storage signed URLs (profile photos, verification
      // images) — every hosted Supabase project serves storage from
      // `<project-ref>.supabase.co`, so a single project-ref wildcard is the
      // minimal pattern that covers local/staging/production alike without
      // allowing any other host. No bucket/path restriction is added here
      // (next/image only controls which *hosts* it will fetch from — bucket
      // privacy and signed-URL authorization are unchanged, enforced
      // entirely backend-side as before).
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      // Local Supabase CLI only (http, fixed port) — never matches a real
      // deployed project, safe to leave in for every environment.
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "54321",
      },
    ],
  },
};

export default nextConfig;
