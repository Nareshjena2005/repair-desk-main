import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  Laptop,
  Tablet,
  Watch,
  Tv,
  Gamepad2,
  ShieldCheck,
  Clock,
  Award,
  Users,
  ChevronDown,
  Star,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const SERVICES = [
  { icon: Smartphone, title: 'Mobile Repair', desc: 'Screen, battery, camera, and water damage repairs for all major brands.' },
  { icon: Laptop, title: 'Laptop Repair', desc: 'Hardware upgrades, motherboard fixes, and performance tune-ups.' },
  { icon: Tablet, title: 'Tablet Repair', desc: 'Display replacement, charging port, and software troubleshooting.' },
  { icon: Watch, title: 'Smartwatch Repair', desc: 'Battery, strap, and screen servicing for wearable devices.' },
  { icon: Tv, title: 'Television Repair', desc: 'Panel, backlight, and circuit board diagnostics and repair.' },
  { icon: Gamepad2, title: 'Gaming Console Repair', desc: 'Controller, disc drive, overheating, and HDMI port repairs.' },
];

const WHY_CHOOSE = [
  { icon: ShieldCheck, title: 'Certified Technicians', desc: 'Every repair is handled by vetted, experienced professionals.' },
  { icon: Clock, title: 'Real-Time Tracking', desc: 'Follow your repair from submission to delivery, live.' },
  { icon: Award, title: 'Quality Guaranteed', desc: 'Every job passes a quality check before it reaches you.' },
  { icon: Users, title: 'Trusted by Thousands', desc: 'A growing community of happy, repeat customers.' },
];

const PROCESS = [
  { step: '01', title: 'Submit Request', desc: 'Tell us about your device and the issue in a couple of minutes.' },
  { step: '02', title: 'Get Assigned', desc: 'A specialist technician is matched to your repair.' },
  { step: '03', title: 'Track Progress', desc: 'Watch your repair move through diagnosis and repair in real time.' },
  { step: '04', title: 'Receive Your Device', desc: 'Pick up or get your repaired device delivered, invoice included.' },
];

const STATS = [
  { value: '25,000+', label: 'Repairs Completed' },
  { value: '4.9/5', label: 'Average Rating' },
  { value: '120+', label: 'Certified Technicians' },
  { value: '< 48h', label: 'Average Turnaround' },
];

const TESTIMONIALS = [
  { name: 'Meera Kapoor', role: 'Verified Customer', text: 'My laptop was fixed faster than expected and the tracking made everything transparent.' },
  { name: 'Daniel Ortiz', role: 'Verified Customer', text: 'Loved being able to see every stage of the repair. The invoice was clean and easy to understand.' },
  { name: 'Priya Sharma', role: 'Verified Customer', text: 'Great communication throughout. The technician left detailed notes on what was fixed.' },
];

const FAQS = [
  { q: 'How long does a typical repair take?', a: 'Most repairs are completed within 24 to 72 hours depending on device type and part availability. You can track exact progress from your dashboard.' },
  { q: 'Do you offer a warranty on repairs?', a: 'Yes, all repairs are backed by a service guarantee. If an issue recurs from the same fault, we address it at no extra cost within the warranty window.' },
  { q: 'Can I track my repair status online?', a: 'Absolutely. Every repair request includes a live visual timeline showing exactly where your device is in the process.' },
  { q: 'What devices do you repair?', a: 'We service mobiles, laptops, tablets, smartwatches, televisions, and gaming consoles across all major brands.' },
];

const FaqItem = ({ item }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="card p-5">
      <button className="w-full flex items-center justify-between text-left" onClick={() => setOpen((o) => !o)}>
        <span className="font-semibold">{item.q}</span>
        <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${open ? 'rotate-180 text-primary' : ''}`} />
      </button>
      {open && <p className="mt-3 text-sm text-dark/60 dark:text-cream/60">{item.a}</p>}
    </div>
  );
};

const Landing = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-36 pb-24 px-6 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/40 rounded-full blur-3xl" />
        <div className="absolute top-40 -left-24 w-72 h-72 bg-secondary/30 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto relative grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/30 text-primary text-xs font-semibold mb-5">
              Trusted Device Repair Platform
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-semibold leading-tight mb-6">
              Expert repairs, <span className="text-primary">tracked</span> from start to finish.
            </h1>
            <p className="text-lg text-dark/60 dark:text-cream/70 mb-8 max-w-lg">
              RepairDesk connects you with certified technicians and gives you full visibility into every stage of your device's repair journey.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="btn-primary">
                Book a Repair <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#services" className="btn-secondary">
                Explore Services
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <p className="font-semibold">Ticket #RD-00248</p>
              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">Repairing</span>
            </div>
            <div className="space-y-4">
              {['Submitted', 'Accepted', 'Assigned', 'Repairing'].map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? 'bg-status-completed text-white' : 'bg-primary text-white ring-4 ring-primary/20'}`}>
                    {i + 1}
                  </div>
                  <span className="text-sm font-medium">{s}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-dark/50 dark:text-cream/50">Device</p>
                <p className="font-semibold">iPhone 14 Pro</p>
              </div>
              <div>
                <p className="text-dark/50 dark:text-cream/50">Estimated Cost</p>
                <p className="font-semibold">$189.00</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-dark text-cream py-14 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-3xl md:text-4xl font-display font-bold text-accent">{s.value}</p>
              <p className="text-sm text-cream/60 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Our Services</h2>
            <p className="text-dark/60 dark:text-cream/60">Comprehensive repair coverage across the devices you rely on every day.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="card p-7 hover:shadow-card transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl2 bg-gradient-warm flex items-center justify-center text-white mb-5">
                  <s.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-dark/60 dark:text-cream/60">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-24 px-6 bg-white dark:bg-[#231D18]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Why Choose RepairDesk</h2>
            <p className="text-dark/60 dark:text-cream/60">A repair experience built around transparency, speed, and quality.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE.map((w) => (
              <div key={w.title} className="text-center p-6">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/30 flex items-center justify-center text-primary mb-4">
                  <w.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-2">{w.title}</h3>
                <p className="text-sm text-dark/60 dark:text-cream/60">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Repair Process</h2>
            <p className="text-dark/60 dark:text-cream/60">A simple four-step journey from submission to delivery.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS.map((p) => (
              <div key={p.step} className="card p-7 relative overflow-hidden">
                <span className="text-5xl font-display font-bold text-accent/50">{p.step}</span>
                <h3 className="font-semibold text-lg mt-3 mb-2">{p.title}</h3>
                <p className="text-sm text-dark/60 dark:text-cream/60">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6 bg-white dark:bg-[#231D18]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Customer Testimonials</h2>
            <p className="text-dark/60 dark:text-cream/60">Real feedback from customers who trusted us with their devices.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card p-7">
                <div className="flex gap-1 mb-4 text-secondary">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-dark/70 dark:text-cream/70 mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/40 flex items-center justify-center font-semibold text-primary">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-dark/50 dark:text-cream/50">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Frequently Asked Questions</h2>
            <p className="text-dark/60 dark:text-cream/60">Everything you need to know before booking a repair.</p>
          </div>
          <div className="space-y-4">
            {FAQS.map((f) => (
              <FaqItem key={f.q} item={f} />
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 px-6 bg-dark text-cream">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-semibold mb-4">Get in touch</h2>
            <p className="text-cream/60 mb-8 max-w-md">
              Have a question before booking a repair? Reach out and our team will get back to you within one business day.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent" /> support@repairdesk.example
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent" /> +1 (555) 010-2030
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-accent" /> 123 Repair Lane, Circuit City
              </div>
            </div>
          </div>
          <form className="card p-7 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <input className="input-field" placeholder="Your Name" />
            <input className="input-field" placeholder="Your Email" type="email" />
            <textarea className="input-field" rows={4} placeholder="How can we help?" />
            <button type="submit" className="btn-primary w-full">
              Send Message
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
