import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { useStore } from '@/context/store'

const icon = {
  ok: <CheckCircle2 size={18} className="text-ok" />,
  warn: <AlertTriangle size={18} className="text-warn" />,
  bad: <XCircle size={18} className="text-bad" />,
  info: <Info size={18} className="text-brand" />,
}

export function Toaster() {
  const toasts = useStore((s) => s.toasts)
  const dismiss = useStore((s) => s.dismissToast)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(92vw,360px)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            onClick={() => dismiss(t.id)}
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-left text-sm font-medium shadow-pop"
          >
            {icon[t.tone]}
            <span>{t.text}</span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
