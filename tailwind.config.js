/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["'Inter'", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        heading: ["'Inter'", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        body: ["'Inter'", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        cta: {
          DEFAULT: "hsl(var(--cta))",
          foreground: "hsl(var(--cta-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        verified: {
          DEFAULT: "hsl(var(--verified))",
          foreground: "hsl(var(--verified-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        "logo-tile": "hsl(var(--logo-tile))",
        pm: {
          primary: "var(--pm-primary)",
          bg: "var(--pm-bg)",
          surface: "var(--pm-surface)",
          text: "var(--pm-text)",
          "text-muted": "var(--pm-text-muted)",
          caption: "var(--pm-caption)",
          border: "var(--pm-border)",
          "field-border": "var(--pm-field-border)",
          divider: "var(--pm-divider)",
          "card-border": "var(--pm-card-border)",
          badge: "var(--pm-badge)",
          danger: "var(--pm-danger)",
          "tint-pink": "var(--pm-tint-pink)",
          "tint-amber": "var(--pm-tint-amber)",
          "tint-lilac": "var(--pm-tint-lilac)",
          "tint-mint": "var(--pm-tint-mint)",
          "banner-cream": "var(--pm-banner-cream)",
          "status-success-bg": "var(--pm-status-success-bg)",
          "status-success-text": "var(--pm-status-success-text)",
          "status-pending-bg": "var(--pm-status-pending-bg)",
          "status-pending-text": "var(--pm-status-pending-text)",
          "unread-row": "var(--pm-unread-row)",
          "switch-off": "var(--pm-switch-off)",
        },
      },
      borderRadius: {
        "3xl": "1.5rem",
        "2xl": "1.125rem",
        xl: "calc(var(--radius) + 2px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        shoppe: "0 10px 30px -8px rgba(35, 25, 28, 0.08), 0 4px 12px -4px rgba(35, 25, 28, 0.04)",
        "shoppe-sm": "0 5px 15px -4px rgba(35, 25, 28, 0.06)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
