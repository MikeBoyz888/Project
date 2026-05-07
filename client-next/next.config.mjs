/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable SCSS support
  sassOptions: {
    silenceDeprecations: ['legacy-js-api'],
  },

  // Allow external images
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
      },
    ],
    unoptimized: true,
  },

  // Turbopack configuration for media files
  turbopack: {
    rules: {
      '*.mp4': {
        loaders: ['file-loader'],
        as: '*.js',
      },
    },
  },

  // Handle static file imports (images, videos)
  webpack(config) {
    config.module.rules.push({
      test: /\.(png|jpg|jpeg|gif|svg|ico)$/i,
      type: "asset/resource",
    });
    config.module.rules.push({
      test: /\.(mp4|webm|ogg|mp3|wav|flac|aac)$/i,
      type: "asset/resource",
      generator: {
        filename: "static/media/[name].[hash][ext]",
      },
    });
    return config;
  },

  // Transpile specific packages
  transpilePackages: [
    "antd",
    "@ant-design",
    "rc-util",
    "rc-picker",
    "rc-pagination",
    "rc-table",
  ],

  // Suppress hydration warnings for dynamic content
  reactStrictMode: false,
};

export default nextConfig;
