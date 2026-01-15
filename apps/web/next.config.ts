import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@repo/agents', '@repo/data', '@repo/operations', '@repo/supabase'],
}

export default nextConfig
