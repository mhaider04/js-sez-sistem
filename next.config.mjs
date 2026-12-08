/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  // PGlite hanya untuk ujian tempatan (env DB_PGLITE); jangan dibundel.
  serverExternalPackages: ['@electric-sql/pglite'],
};
export default nextConfig;
