'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { OnboardingShell } from '@/components/screens/onboarding-shell'
import { cn } from '@/lib/utils'
import { CheckCircle2, FileText, Loader2, Trash2, UploadCloud, X } from 'lucide-react'

type Status = 'idle' | 'uploading' | 'ready' | 'invalid'

const accepted = ['application/pdf', 'image/png', 'image/jpeg']

export function UploadScreen({
  onComplete,
  onBack,
}: {
  onComplete: (dosha: { vata: number; pitta: number; kapha: number }) => void
  onBack: () => void
}) {
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [file, setFile] = useState<{ name: string; size: string; preview?: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    if (!accepted.includes(f.type)) {
      setStatus('invalid')
      setFile({ name: f.name, size: `${(f.size / 1024).toFixed(0)} KB` })
      return
    }
    setStatus('uploading')
    setFile({
      name: f.name,
      size: `${(f.size / 1024).toFixed(0)} KB`,
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : undefined,
    })
    setTimeout(() => setStatus('ready'), 1200)
  }

  function reset() {
    setFile(null)
    setStatus('idle')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <OnboardingShell
      step={3}
      totalSteps={5}
      eyebrow="Health Report"
      title="Upload your prescription or health report"
      description="We read your existing markers — digestion notes, blood values, physician remarks — and translate them into an Ayurvedic profile."
      onBack={onBack}
    >
      <div className="card-elevated p-7">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            const f = e.dataTransfer.files?.[0]
            if (f) handleFile(f)
          }}
          className={cn(
            'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-smooth',
            dragging ? 'border-mint bg-accent' : 'border-border bg-background',
          )}
        >
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-forest">
            <UploadCloud className="size-6" />
          </span>
          <p className="mt-5 font-serif text-lg font-semibold text-forest">Drag and drop your document here</p>
          <p className="mt-1.5 text-sm text-label">PDF, PNG or JPG — maximum 10 MB</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            className="mt-6 border-border bg-card text-forest transition-smooth hover:bg-accent"
          >
            Browse files
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFile(f)
            }}
          />
        </div>

        {file && (
          <div
            className={cn(
              'mt-5 flex items-center gap-4 rounded-xl border p-4 animate-fade-rise',
              status === 'invalid' ? 'border-nonveg bg-nonveg-tint' : 'border-border bg-card',
            )}
          >
            <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent">
              {file.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file.preview} alt="Uploaded report preview" className="size-full object-cover" />
              ) : (
                <FileText className="size-5 text-sage" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
              <p className="mt-0.5 text-xs text-label">{file.size}</p>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                {status === 'uploading' && (
                  <span className="flex items-center gap-1.5 text-sage">
                    <Loader2 className="size-3.5 animate-spin" /> Uploading and validating…
                  </span>
                )}
                {status === 'ready' && (
                  <span className="flex items-center gap-1.5 text-veg">
                    <CheckCircle2 className="size-3.5" /> Validated and ready to process
                  </span>
                )}
                {status === 'invalid' && (
                  <span className="flex items-center gap-1.5 text-nonveg">
                    <X className="size-3.5" /> Unsupported format — please upload a PDF, PNG or JPG
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              aria-label="Remove file"
              className="rounded-lg p-2 text-label transition-smooth hover:bg-accent hover:text-forest"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        )}
      </div>

      <Button
        onClick={() => onComplete({ vata: 38, pitta: 40, kapha: 22 })}
        disabled={status !== 'ready'}
        className="mt-7 h-11 w-full bg-forest text-primary-foreground transition-smooth hover:bg-sage sm:w-auto sm:px-8"
      >
        Process Document
      </Button>
    </OnboardingShell>
  )
}
