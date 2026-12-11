"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const footerLinks = {
  "Quick Links": [
    { name: "Men", href: "/men" },
    { name: "Women", href: "/women" },
    { name: "Kids", href: "/kids" },
    { name: "New Arrivals", href: "/products?newArrivals=true" },
    { name: "Sale", href: "/sale" },
  ],
  "Customer Service": [
    { name: "Contact Us", href: "/contact" },
    { name: "Shipping Policy", href: "/shipping-policy" },
    { name: "Track Order", href: "/track-order" },
    { name: "My Account", href: "/account" },
  ],
  "Company": [
    { name: "About Us", href: "/about" },
    { name: "Return Policy", href: "/return-policy" },
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms & Conditions", href: "/terms" },
  ],
};

const socialLinks = [
  { name: "WhatsApp", href: "https://wa.me/923347092152?text=Hi%21%20I%20have%20a%20question%20about%20Aamir%20Fabrics.", icon: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" },
];

const paymentMethods = ["Visa", "Mastercard", "JazzCash", "EasyPaisa", "COD"];

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white/70">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-4">
              <span className="font-heading text-3xl font-bold text-white tracking-wide">
                Aamir Fabrics
              </span>
              <span className="block text-accent text-[10px] tracking-[0.3em] uppercase font-body mt-1">
                Premium Fabrics
              </span>
            </Link>
            <p className="font-body text-sm text-white/40 leading-relaxed mb-6 max-w-sm">
              Your destination for premium unstitched fabrics from Pakistan&apos;s finest brands.
              Experience luxury, quality, and elegance — all under one roof.
            </p>

            {/* Social Links */}
            <div className="flex items-center space-x-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -3, scale: 1.1 }}
                  className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-accent hover:bg-accent/10 transition-all duration-300"
                  aria-label={social.name}
                >
                  <svg className="w-4 h-4 text-white/60 hover:text-accent" fill="currentColor" viewBox="0 0 24 24">
                    <path d={social.icon} />
                  </svg>
                </motion.a>
              ))}
            </div>

            {/* Contact */}
            <ul className="font-body text-sm text-white/40 space-y-2 mt-6">
              <li>
                <a href="tel:+923347092152" className="hover:text-accent transition-colors">
                  +92 334 7092152
                </a>
              </li>
              <li>
                <a href="mailto:info@aamirfabrics.com" className="hover:text-accent transition-colors">
                  info@aamirfabrics.com
                </a>
              </li>
              <li>Main Market, Lahore, Pakistan</li>
              <li>
                <a
                  href="https://wa.me/923347092152?text=Hi%21%20I%20have%20a%20question%20about%20Aamir%20Fabrics."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-body text-sm font-semibold text-white tracking-wider uppercase mb-6">
                {title}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="font-body text-sm text-white/40 hover:text-accent transition-colors duration-300"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-body text-xs text-white/30 tracking-wider">
              © 2026 Aamir Fabrics. All Rights Reserved.
            </p>

            {/* Payment Methods */}
            <div className="flex items-center space-x-4">
              <span className="font-body text-xs text-white/30 tracking-wider">We Accept:</span>
              {paymentMethods.map((method) => (
                <span
                  key={method}
                  className="font-body text-[10px] text-white/50 bg-white/10 px-2 py-1 rounded tracking-wider"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
