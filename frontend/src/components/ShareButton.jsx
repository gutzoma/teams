import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Share2, Check, Link2 } from 'lucide-react'

export default function ShareButton({ title, text }) {
  const [state, setState] = useState('idle') // idle | copied

  const handleShare = async () => {
    const url = window.location.href

    if (navigator.share) {
      try {
        await navigator.share({ title: title ?? document.title, text: text ?? '', url })
      } catch (_) { /* user cancelled */ }
      return
    }

    try {
      await navigator.clipboard.writeText(url)
      setState('copied')
      setTimeout(() => setState('idle'), 2500)
    } catch (_) {}
  }

  const copied = state === 'copied'

  return (
    <motion.button
      onClick={handleShare}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      className={`
        inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full
        text-sm font-semibold transition-all duration-300 select-none
        border backdrop-blur-sm
        ${copied
          ? 'bg-green-500/15 border-green-500/30 text-green-400 shadow-[0_0_20px_rgba(34,197,94,0.15)]'
          : 'bg-brand-600/15 border-brand-500/30 text-brand-300 hover:bg-brand-600/25 hover:border-brand-400/50 shadow-[0_0_20px_rgba(var(--brand-600),0.1)] hover:shadow-[0_0_28px_rgba(var(--brand-600),0.22)]'
        }
      `}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <Check size={15} strokeWidth={2.5} />
            ¡Enlace copiado!
          </motion.span>
        ) : (
          <motion.span
            key="share"
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <Share2 size={15} />
            Compartir
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
