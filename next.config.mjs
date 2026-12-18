import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Prevent ESLint from scanning Windows junction points in user directory
    ignoreDuringBuilds: true,
  },
  webpack: (config) => {
    config.resolve.symlinks = false;
    return config;
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
    serverComponentsExternalPackages: [
      "sharp",
      "ffmpeg-static",
      "jimp",
      "@prisma/client",
    ],
    outputFileTracingExcludes: {
      "*": [
        "public/**",
        "src/generated/client/**",
        "src/generated/prisma-client/**",
        "node_modules/ffmpeg-static/**",
        "node_modules/jimp/**",
        "node_modules/sharp/**",
      ],
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.ap-south-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.ap-southeast-2.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/produts",
        destination: "/products",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/favicon.ico",
        destination: "/images/ozelis-logo.png",
      },
      {
        source: "/images/logo-ozelis.png",
        destination: "/images/ozelis-logo.png",
      },
    ];
  },
};

export default nextConfig;
