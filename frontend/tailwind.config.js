/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#0A0F1C", // Dark Navy
                foreground: "#FFFFFF",
                primary: {
                    DEFAULT: "#3B82F6", // Bright Blue
                    foreground: "#FFFFFF",
                },
                secondary: {
                    DEFAULT: "#1E293B", // Slate 800
                    foreground: "#A0A7B4",
                },
                accent: {
                    DEFAULT: "#3B82F6",
                    foreground: "#FFFFFF",
                },
                muted: {
                    DEFAULT: "#1E293B",
                    foreground: "#A0A7B4",
                },
                card: {
                    DEFAULT: "rgba(255, 255, 255, 0.05)",
                    foreground: "#FFFFFF",
                },
                border: "rgba(255, 255, 255, 0.1)",
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            animation: {
                "meteor-effect": "meteor 5s linear infinite",
            },
            keyframes: {
                meteor: {
                    "0%": { transform: "rotate(215deg) translateX(0)", opacity: "1" },
                    "70%": { opacity: "1" },
                    "100%": {
                        transform: "rotate(215deg) translateX(-500px)",
                        opacity: "0",
                    },
                },
            },
        },
    },
    plugins: [],
}
