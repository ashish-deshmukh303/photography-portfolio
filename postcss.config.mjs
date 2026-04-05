/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: { config: "./styles/tailwind.config.js" },
  },
};

export default config;
