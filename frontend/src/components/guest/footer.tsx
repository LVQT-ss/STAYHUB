import Link from "next/link";
import { Building2, Github, Twitter, Mail } from "lucide-react";

const footerLinks = {
  Product: [
    { name: "Search Properties", href: "/search" },
    { name: "Top Cities", href: "/search?featured=true" },
    { name: "Become a Host", href: "/register?tab=host" },
    { name: "Pricing", href: "/pricing" },
  ],
  Company: [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Blog", href: "/blog" },
    { name: "Press", href: "/press" },
  ],
  Support: [
    { name: "Help Center", href: "/help" },
    { name: "Safety", href: "/safety" },
    { name: "Cancellation Policy", href: "/cancellation" },
    { name: "Contact Us", href: "/contact" },
  ],
  Legal: [
    { name: "Terms of Service", href: "/terms" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Cookie Policy", href: "/cookies" },
  ],
};

export function GuestFooter() {
  return (
    <footer className="relative mt-auto">
      <div className="backdrop-blur-xl bg-white/5 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">StayHub</span>
              </Link>
              <p className="text-sm text-white/50 mb-4 leading-relaxed">
                Discover extraordinary places to stay around the world. Your
                next adventure awaits.
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="#"
                  className="p-2 rounded-lg backdrop-blur-md bg-white/10 border border-white/15 text-white/60 hover:text-white hover:bg-white/15 transition-all"
                >
                  <Twitter className="h-4 w-4" />
                </a>
                <a
                  href="#"
                  className="p-2 rounded-lg backdrop-blur-md bg-white/10 border border-white/15 text-white/60 hover:text-white hover:bg-white/15 transition-all"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href="#"
                  className="p-2 rounded-lg backdrop-blur-md bg-white/10 border border-white/15 text-white/60 hover:text-white hover:bg-white/15 transition-all"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Links */}
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category}>
                <h3 className="text-sm font-semibold text-white mb-3">
                  {category}
                </h3>
                <ul className="space-y-2">
                  {links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/50 hover:text-white/80 transition-colors"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/40">
              &copy; {new Date().getFullYear()} StayHub. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/terms"
                className="text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                Terms
              </Link>
              <Link
                href="/privacy"
                className="text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/cookies"
                className="text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
