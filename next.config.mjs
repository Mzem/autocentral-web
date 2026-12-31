/** @type {import('next').NextConfig} */
const nextConfig = {
  // API answers kept in memory (they are on disk anyway). With the default of
  // 50 MB, a crawler going through thousands of ads fills the small container.
  cacheMaxMemorySize: 8 * 1024 * 1024
}

export default nextConfig
