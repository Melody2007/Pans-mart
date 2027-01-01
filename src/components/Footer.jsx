import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Stethoscope } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/60">
      <div className="container py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-logo-tile">
                <Stethoscope className="h-4 w-4 text-primary" />
              </span>
              <span className="font-heading text-base font-bold tracking-tight text-primary">
                Pans Mart
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              A calm, zero-fee students online marketplace for health-faculty students and
              lecturers. Discover verified textbooks, lab coats, clinical equipment, and hostel
              gear, and arrange handover directly on WhatsApp.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs text-verified">
              <ShieldCheck className="h-4 w-4" />
              <span>Zero listing fees · Verified sellers · Direct WhatsApp contact</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-foreground">
              Marketplace
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/Marketplace" className="hover:text-primary">
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link to="/Sell" className="hover:text-primary">
                  List an Item
                </Link>
              </li>
              <li>
                <Link to="/my-listings" className="hover:text-primary">
                  My Listings
                </Link>
              </li>
              <li>
                <Link to="/order-history" className="hover:text-primary">
                  Inquiries & Purchases
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-heading text-xs font-semibold uppercase tracking-wider text-foreground">
              Member Resources
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/seller-dashboard" className="hover:text-primary">
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-primary">
                  Seller Verification
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-primary">
                  Zero-Fee Policy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary">
                  About & Safety Guide
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary">
                  Student Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Pans Mart — Students Online Marketplace. All rights reserved.</p>
          <p>Transactions take place directly between students and sellers on WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
