import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#1B2A41", paper: "#FBFAF6", tag: "#F2C94C", found: "#2F7D5B", lost: "#C8553D" },
    fontFamily: { sans: ["var(--font-body)", "system-ui", "sans-serif"] } } },
  plugins: [],
} satisfies Config;
