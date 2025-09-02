// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export const darkMode = ["class"];
export const content = [
  "./index.html",
  "./src/**/*.{js,ts,jsx,tsx}",
];
export const theme = {
  extend: {
    fontFamily: {
      sans: ["Inter", "sans-serif"], // เปลี่ยน/ลบได้
    },
    colors: {
      primary: "#1E40AF", // Theme A
      secondary: "#374151",
      accent: "#10B981",
      danger: "#EF4444",
    },
  },
};
export const plugins = [];
