/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    dirs: ['app', '__tests__'],
  },
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
};

module.exports = nextConfig;
