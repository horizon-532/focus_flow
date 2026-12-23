import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { FocusFlowLogo } from './Logo';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string, email: string) => void;
  defaultName?: string;
  defaultEmail?: string;
}

export function LoginModal({
  open,
  onClose,
  onSubmit,
  defaultName = 'Maya Patel',
  defaultEmail = 'maya.patel@university.edu',
}: LoginModalProps) {
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [error, setError] = useState('');

  const handleForm = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to personalize your dashboard.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid student email address.');
      return;
    }
    setError('');
    onSubmit(name.trim(), email.trim());
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-700/80 shadow-xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <FocusFlowLogo size="sm" />
                <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
                  Sign in to your workspace
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Your study plan and progress stay saved locally in this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleForm} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Student Name
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40 focus:border-[#456BFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Student Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@school.edu"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40 focus:border-[#456BFF]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white font-medium text-sm transition-colors"
              >
                Continue to Dashboard
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
