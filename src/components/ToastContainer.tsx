import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Info, X } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useFocusFlow();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const isAchievement = toast.tone === 'achievement';
          const isSuccess = toast.tone === 'success';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3.5 border shadow-lg ${
                isAchievement
                  ? 'bg-slate-900 text-white border-indigo-400/40 dark:bg-indigo-950/95'
                  : 'bg-white text-slate-900 border-slate-200 dark:bg-[#121931] dark:text-slate-100 dark:border-slate-700/80'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isAchievement ? (
                  <Award className="w-5 h-5 text-amber-400" />
                ) : isSuccess ? (
                  <CheckCircle2 className="w-5 h-5 text-[#456BFF] dark:text-[#38BDF8]" />
                ) : (
                  <Info className="w-5 h-5 text-slate-400" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description && (
                  <p
                    className={`mt-0.5 text-xs leading-relaxed ${
                      isAchievement ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className={`shrink-0 p-1 rounded-md transition-colors ${
                  isAchievement
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
