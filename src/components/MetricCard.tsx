import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon: LucideIcon
  description?: string
  accentClass?: string // Tailwind gradient classes or border accent
}

export default function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  description,
  accentClass = 'from-blue-500/10 to-indigo-500/5'
}: MetricCardProps) {
  return (
    <div className="card-base card-interactive flex flex-col justify-between relative overflow-hidden hover:-translate-y-0.5 group">

      {/* Subtle background glow */}
      <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-gradient-to-br ${accentClass} opacity-30 dark:opacity-20 blur-xl group-hover:scale-125 transition-transform duration-500`} />

      <div className="flex justify-between items-start z-10">
        <div>
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {title}
          </span>
          <div className="flex items-baseline space-x-1 mt-1.5">
            <span className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {value}
            </span>
            {unit && (
              <span className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                {unit}
              </span>
            )}
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-blue-500 dark:text-blue-400">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {description && (
        <span className="text-xs text-slate-400 dark:text-slate-500 mt-4 font-medium z-10 leading-relaxed">
          {description}
        </span>
      )}
    </div>
  )
}
