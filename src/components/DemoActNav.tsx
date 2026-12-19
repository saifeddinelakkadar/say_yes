import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronUp, ChevronDown, RefreshCw } from 'lucide-react'

interface DemoActNavProps {
  currentAct: number
  totalActs: number
  onJump: (index: number) => void
  onReplay: () => void
  isKeepsake: boolean
}

export const DemoActNav = ({
  currentAct,
  totalActs,
  onJump,
  onReplay,
  isKeepsake,
}: DemoActNavProps) => {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="absolute top-4 start-4 z-40"
    >
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen((o) => !o)}
          className="p-2.5 rounded-full bg-white/5 text-text hover:bg-white/10 transition border border-white/10 backdrop-blur"
          aria-label="Jump to act"
        >
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {open && (
          <div className="flex flex-wrap gap-1.5">
            {[...Array(totalActs)].map((_, i) => {
              const active = i === currentAct
              const done = i < currentAct
              return (
                <button
                  key={i}
                  onClick={() => onJump(i)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-medium transition border ${
                    active
                      ? 'bg-accent text-[#0b0711] border-accent shadow-lg'
                      : done
                        ? 'bg-white/10 text-text border-white/20'
                        : 'bg-white/5 text-text-muted/60 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {i + 1}
                </button>
              )
            })}
            {isKeepsake && (
              <button
                onClick={onReplay}
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-medium bg-white/5 text-text border border-white/10 hover:bg-white/10 transition flex items-center gap-1"
              >
                <RefreshCw size={12} /> {'Replay'}
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}
