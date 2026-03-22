import Link from "next/link";
import { Home, Mail, Phone, MapPin } from "lucide-react";

const footerLinks = {
  services: [
    { href: "/services/electrician", label: "Electrician" },
    { href: "/services/plumber", label: "Plumber" },
    { href: "/services/cleaner", label: "Home Cleaning" },
    { href: "/services/ac-repair", label: "AC Repair" },
    { href: "/services/pest-control", label: "Pest Control" },
  ],
  company: [
    { href: "/", label: "About Us" },
    { href: "/contact", label: "Contact" },
    { href: "/", label: "Careers" },
    { href: "/", label: "Blog" },
  ],
  support: [
    { href: "/contact", label: "Help Center" },
    { href: "/", label: "Terms of Service" },
    { href: "/", label: "Privacy Policy" },
    { href: "/", label: "Refund Policy" },
  ],
};

export function Footer() {
  return (
    <footer className="section-footer text-gray-400">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-6 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/90 shadow-lg shadow-primary/20 group-hover:bg-primary group-hover:shadow-primary/40 transition-all duration-300">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-extrabold text-white">
                Home<span className="text-primary/80">Serve</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-500">
              Your trusted partner for all household services. Quality work, verified professionals, and complete peace of mind.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-sm text-gray-500">
                <Mail className="h-4 w-4 text-primary/50" />
                <span>support@homeserve.com</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-gray-500">
                <Phone className="h-4 w-4 text-primary/50" />
                <span>1-800-HOMESERVE</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-gray-500">
                <MapPin className="h-4 w-4 text-primary/50" />
                <span>New York, NY 10001</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-bold text-white uppercase tracking-[0.2em]">
              Services
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-bold text-white uppercase tracking-[0.2em]">
              Company
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-bold text-white uppercase tracking-[0.2em]">
              Support
            </h3>
            <ul className="flex flex-col gap-2.5">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-500 transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between border-t border-white/5 pt-8 gap-3 sm:flex-row">
          <p className="text-xs text-gray-600">
            © 2026 HomeServe. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-600">Powered by</span>
            <span className="text-xs font-semibold text-primary/60">
              HomeServe Technology
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
