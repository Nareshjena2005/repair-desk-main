import React from 'react';
import { Wrench, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => (
  <footer className="bg-dark text-cream/80">
    <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
      <div>
        <div className="flex items-center gap-2 font-display text-xl font-semibold text-cream mb-4">
          <span className="w-9 h-9 rounded-xl bg-gradient-warm flex items-center justify-center text-white">
            <Wrench className="w-4.5 h-4.5" />
          </span>
          RepairDesk
        </div>
        <p className="text-sm text-cream/60 max-w-xs">
          Trusted device repair management, from drop-off to delivery, with full visibility at every step.
        </p>
        <div className="flex gap-3 mt-5">
          {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
            <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-cream mb-4">Services</h4>
        <ul className="space-y-2 text-sm text-cream/60">
          <li>Mobile Repair</li>
          <li>Laptop Repair</li>
          <li>Tablet Repair</li>
          <li>Smartwatch Repair</li>
          <li>Television Repair</li>
          <li>Gaming Console Repair</li>
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-cream mb-4">Company</h4>
        <ul className="space-y-2 text-sm text-cream/60">
          <li><a href="#services" className="hover:text-cream">Services</a></li>
          <li><a href="#process" className="hover:text-cream">Repair Process</a></li>
          <li><a href="#testimonials" className="hover:text-cream">Testimonials</a></li>
          <li><a href="#faq" className="hover:text-cream">FAQ</a></li>
        </ul>
      </div>

      <div>
        <h4 className="font-semibold text-cream mb-4">Contact</h4>
        <ul className="space-y-2 text-sm text-cream/60">
          <li>123 Repair Lane, Circuit City</li>
          <li>support@repairdesk.example</li>
          <li>+1 (555) 010-2030</li>
          <li>Mon–Sat: 9am – 7pm</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10 py-6 text-center text-xs text-cream/50">
      © {new Date().getFullYear()} RepairDesk. All rights reserved.
    </div>
  </footer>
);

export default Footer;
