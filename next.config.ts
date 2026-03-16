import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Статический экспорт для Netlify
  output: 'export',
  
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  
  // Для статического экспорта
  trailingSlash: true,
  
  // Отключаем оптимизацию изображений
  images: {
    unoptimized: true,
  },
  
  // Базовый путь (пустой для корня)
  basePath: '',
};

export default nextConfig;
