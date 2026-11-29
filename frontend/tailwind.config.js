/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            container: {
                center: true,
                padding: "1rem",
                screens: { lg: "1024px", xl: "1200px", "2xl": "1400px" },
            },
        },
    },
    plugins: [],
};
