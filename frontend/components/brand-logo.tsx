import { cn } from '@/lib/utils'

export function BrandMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-xl',
        tone === 'dark' ? 'bg-forest' : 'bg-[color:var(--tint)]',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none">
        <path
          d="M12 21c0-5 2-9 7-11-1 6-3 9-7 11Z"
          fill={tone === 'dark' ? 'var(--mint)' : 'var(--sage)'}
          opacity="0.95"
        />
        <path
          d="M12 21C12 16 10 12 5 10c1 6 3 9 7 11Z"
          fill={tone === 'dark' ? 'var(--tint)' : 'var(--forest)'}
          opacity="0.85"
        />
        <path
          d="M12 20V9"
          stroke={tone === 'dark' ? 'var(--tint)' : 'var(--forest)'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="5.5" r="2.6" fill={tone === 'dark' ? 'var(--mint)' : 'var(--sage)'} />
      </svg>
    </span>
  )
}

export function BrandLogo({
  tone = 'dark',
  showTagline = true,
  className,
}: {
  tone?: 'dark' | 'light'
  showTagline?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <BrandMark tone={tone} />
      <div className="leading-tight">
        <p className={cn('font-serif text-base font-semibold tracking-tight', tone === 'dark' ? 'text-forest' : 'text-[color:var(--tint)]')}>
          ArogyaDhanSampada
        </p>
        {showTagline && (
          <p className={cn('text-[11px] tracking-wide', tone === 'dark' ? 'text-label' : 'text-[color:var(--mint)]')}>
            Ayurvedic Health Intelligence
          </p>
        )}
      </div>
    </div>
  )
}
