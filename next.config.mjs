/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // So your 192.168.x.x origin doesn't warn in dev (Next 15+)
    allowedDevOrigins: ["http://192.168.1.9:3000", "http://localhost:3000"],
  },
}

export default nextConfig
