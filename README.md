# Pans Mart — Students Online Marketplace

**Pans Mart** is a calm, credible students online marketplace built for health-faculty students and lecturers (Pharmacy, Medical Laboratory Science, Nursing, and allied departments) to buy and sell textbooks, lab coats, clinical instruments, electronics, and hostel essentials.

## Key Features & Architecture

- **Standalone Local-First Engine (`src/api/pansMartClient.js`)**:
  - Zero external SaaS dependencies — runs 100% standalone with persistent `localStorage` data stores (`products`, `categories`, `testimonials`, `reviews`, `inquiries`, `whatsapp_clicks`, `users`, and validated local image storage).
  - Pre-seeded with realistic campus listings, verified student sellers, buyer reviews, historical WhatsApp lead metrics, and instant 1-click Demo Campus Accounts (**Student Seller** and **Faculty Admin**).
- **Direct WhatsApp DM Checkout (`https://wa.me/+234**********`)**:
  - Transactions happen directly between campus buyers and sellers on WhatsApp with zero commission fees.
  - Clicking **Buy on WhatsApp** logs the lead for the seller's dashboard, saves a private inquiry for the buyer, and opens `https://wa.me/+234**********` pre-filled with:
    > `"Hi, I am interested in purchasing <seller's listing>"`
- **Uvodo E-Commerce UI Panels**:
  - **Storefront Utility Header & Department Quick-Rail** (`src/components/Header.jsx`)
  - **3-Panel Storefront Hero Grid & Tabbed Showcase** (`src/pages/Home.jsx`)
  - **2-Column Faceted Filter Sidebar & Grid/List Catalog** (`src/pages/Marketplace.jsx`)
  - **2-Column Quick View Product Inspection Modal** (`src/components/listings/ProductQuickViewDialog.jsx`)
  - **Seller Control Hub** (`src/pages/SellerDashboard.jsx`) & **Faculty Admin Control Center** (`src/pages/Admin.jsx`)

## Running Locally

```bash
npm install
npm run dev
```

Then open **http://localhost:5173/** in your browser.
