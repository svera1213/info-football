/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Status tokens for match state — use as bg-status-live, bg-status-finished, bg-status-upcoming
        // Never hardcode these colors directly in components
        status: {
          live: '#EF4444',      // red — match in progress
          finished: '#6B7280',  // gray — match ended
          upcoming: '#3B82F6',  // blue — match not started
        },
      },
    },
  },
  plugins: [],
}
