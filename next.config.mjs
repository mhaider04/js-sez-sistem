/** @type {import('next').NextConfig} */
// Had muat naik sijil 4 MB (had badan permintaan fungsi Vercel ialah 4.5 MB).
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  serverExternalPackages: ['@electric-sql/pglite'],
  experimental: { serverActions: { bodySizeLimit: '4.4mb' } },
};
export default nextConfig;
