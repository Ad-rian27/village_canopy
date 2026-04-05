import Link from 'next/link';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-900 text-forest-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold text-white mb-3">
              <Leaf className="w-5 h-5 text-forest-400" /> Village Canopy
            </Link>
            <p className="text-sm text-forest-300 leading-relaxed">
              An eco-tourism homestay in the heart of Wayanad, Kerala. Reconnect with nature, mindfully.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wide">Explore</h4>
            <ul className="space-y-2 text-sm text-forest-300">
              {[['Rooms', '/rooms'], ['Experiences', '/experiences'], ['Travel Guide', '/travel']].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wide">Support</h4>
            <ul className="space-y-2 text-sm text-forest-300">
              {[['My Bookings', '/dashboard'], ['Cancellation Policy', '/policy'], ['FAQs', '/faq']].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wide">Contact</h4>
            <ul className="space-y-3 text-sm text-forest-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-forest-400" />
                Wayanad, Kerala — 673579
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-forest-400" />
                +91 98765 43210
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-forest-400" />
                hello@villagecanopy.in
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-forest-800 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-sm text-forest-400">© {new Date().getFullYear()} Village Canopy. All rights reserved.</p>
          <p className="text-xs text-forest-500">Committed to responsible eco-tourism 🌿</p>
        </div>
      </div>
    </footer>
  );
}
