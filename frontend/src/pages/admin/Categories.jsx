import React from 'react';
import { Smartphone, Laptop, Tablet, Watch, Tv, Gamepad2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';

const CATEGORIES = [
  { name: 'Mobile', icon: Smartphone, desc: 'Smartphones from all major brands.' },
  { name: 'Laptop', icon: Laptop, desc: 'Laptops and notebooks, all form factors.' },
  { name: 'Tablet', icon: Tablet, desc: 'Tablets and 2-in-1 devices.' },
  { name: 'Smartwatch', icon: Watch, desc: 'Wearables and smartwatches.' },
  { name: 'Television', icon: Tv, desc: 'LED, OLED, and smart TVs.' },
  { name: 'Gaming Console', icon: Gamepad2, desc: 'Home and handheld gaming consoles.' },
];

const AdminCategories = () => (
  <DashboardLayout title="Device Categories" subtitle="Categories available for repair submissions">
    <div className="card p-5 mb-6 text-sm text-dark/60 dark:text-cream/60">
      These categories are wired directly into the repair request form and database schema. To add a new category, extend the{' '}
      <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-xs">deviceType</code> enum on the{' '}
      <code className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-xs">RepairRequest</code> model and the corresponding frontend select options.
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {CATEGORIES.map((c) => (
        <div key={c.name} className="card p-6">
          <div className="w-12 h-12 rounded-xl2 bg-gradient-warm flex items-center justify-center text-white mb-4">
            <c.icon className="w-6 h-6" />
          </div>
          <h3 className="font-semibold mb-1">{c.name}</h3>
          <p className="text-sm text-dark/60 dark:text-cream/60">{c.desc}</p>
        </div>
      ))}
    </div>
  </DashboardLayout>
);

export default AdminCategories;
