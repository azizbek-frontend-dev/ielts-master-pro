import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['172.20.10.3', 'localhost'],
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;