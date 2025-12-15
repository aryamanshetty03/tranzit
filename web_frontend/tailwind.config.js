/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#0F172A", // Slate 900
                accent: "#3B82F6", // Blue 500
                background: "#F8FAFC", // Slate 50
            },
            fontFamily: {
                outfit: ['"Outfit"', "sans-serif"],
                inter: ['"Inter"', "sans-serif"],
            }
        },
    },
    plugins: [],
}
