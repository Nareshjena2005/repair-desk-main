import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ icon: Icon, label, value, accent = 'text-primary', trend }) => (
  <motion.div
    className="card p-5 flex items-center gap-4"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className={`w-12 h-12 rounded-xl2 flex items-center justify-center bg-accent/25 ${accent}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm text-dark/60 dark:text-cream/60">{label}</p>
      <p className="text-2xl font-bold font-display">{value}</p>
      {trend && <p className="text-xs text-status-success mt-0.5">{trend}</p>}
    </div>
  </motion.div>
);

export default StatCard;
