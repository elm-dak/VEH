/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        'veh-dark': '#1a0e0a', 
        'veh-brown': '#3d2314',
        'veh-red': '#8a1c1c',
        'veh-gold': '#c9a66b',
        'veh-cream': '#f2e8dc',
      },
      fontFamily: {
        medieval: 'serif', // Replace with your actual medieval font
      },
    },
  },
  plugins: [],
};