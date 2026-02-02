/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Docker/Cloud Run deployment
  output: 'standalone',
  
  webpack: (config, { isServer }) => {
    // Handle WASM files for tree-sitter
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };

    // Fix for tree-sitter WASM
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
    };

    return config;
  },
};

export default nextConfig;
