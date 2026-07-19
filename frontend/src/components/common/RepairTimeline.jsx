import React from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const WORKFLOW = ['Submitted', 'Accepted', 'Assigned', 'Diagnosing', 'Repairing', 'Quality Check', 'Completed', 'Delivered'];

const RepairTimeline = ({ currentStatus }) => {
  if (currentStatus === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300">
        <X className="w-5 h-5" />
        <span className="font-medium">This repair request was cancelled.</span>
      </div>
    );
  }

  const currentIndex = WORKFLOW.indexOf(currentStatus);

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex items-center min-w-[720px] md:min-w-0">
        {WORKFLOW.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center flex-1 relative">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 z-10 ${
                    isDone
                      ? 'bg-status-completed border-status-completed text-white'
                      : isCurrent
                      ? 'bg-primary border-primary text-white ring-4 ring-primary/20'
                      : 'bg-white dark:bg-[#2A2420] border-black/10 dark:border-white/15 text-dark/40 dark:text-cream/40'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4" /> : idx + 1}
                </motion.div>
                <span
                  className={`mt-2 text-[11px] text-center font-medium leading-tight px-1 ${
                    isCurrent ? 'text-primary' : isDone ? 'text-status-completed' : 'text-dark/40 dark:text-cream/40'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < WORKFLOW.length - 1 && (
                <div
                  className={`h-0.5 flex-1 -mt-5 ${idx < currentIndex ? 'bg-status-completed' : 'bg-black/10 dark:bg-white/10'}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default RepairTimeline;
