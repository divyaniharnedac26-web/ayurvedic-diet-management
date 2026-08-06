'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { quizQuestions } from '@/lib/ayur-data'
import { cn } from '@/lib/utils'
import { ArrowLeft, ArrowRight, Check, UploadCloud, FileText, CheckCircle2, Loader2, X, Trash2 } from 'lucide-react'
import { AssessmentService } from '@/lib/api/assessmentService'

type Section = 'prakriti' | 'prescription-choice' | 'prescription-upload' | 'vikriti' | 'agni' | 'clinical' | 'submitting'

const acceptedFileTypes = ['application/pdf', 'image/png', 'image/jpeg']

export function QuizScreen({
  mode = 'all',
  onComplete,
  onBack,
}: {
  mode?: 'all' | 'prakriti' | 'wellness'
  onComplete: (dosha?: { vata: number; pitta: number; kapha: number }) => void
  onBack: () => void
}) {
  const [section, setSection] = useState<Section>(
    mode === 'wellness' ? 'prescription-choice' : 'prakriti'
  )
  const [subIndex, setSubIndex] = useState(0)

  // Answers State
  const [prakritiAnswers, setPrakritiAnswers] = useState<string[]>([])
  const [vikritiAnswers, setVikritiAnswers] = useState<string[]>([])
  const [agniAnswers, setAgniAnswers] = useState<string[]>([])
  const [clinicalAnswers, setClinicalAnswers] = useState<string[]>([])

  // Prescription State
  const [prescriptionChoice, setPrescriptionChoice] = useState<'yes' | 'no' | null>(null)
  const [dragging, setDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'ready' | 'invalid'>('idle')
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Determine active question index mapping in ayur-data
  let activeQuestionIndex = 0
  let categoryName = ''
  if (section === 'prakriti') {
    activeQuestionIndex = subIndex
    categoryName = 'Prakriti (Birth Constitution)'
  } else if (section === 'vikriti') {
    activeQuestionIndex = 4 + subIndex
    categoryName = "Vikriti (Today's Imbalance)"
  } else if (section === 'agni') {
    activeQuestionIndex = 8 + subIndex
    categoryName = 'Agni (Digestive Fire)'
  } else if (section === 'clinical') {
    activeQuestionIndex = 12 + subIndex
    categoryName = 'Clinical Exclusion'
  }

  const q = quizQuestions[activeQuestionIndex]

  // Calculate Progress
  let totalStepsCount = 4
  let currentStepNum = 1
  if (mode === 'all') {
    totalStepsCount = prescriptionChoice === 'yes' ? 14 : 18
    if (section === 'prakriti') {
      currentStepNum = subIndex + 1
    } else if (section === 'prescription-choice') {
      currentStepNum = 5
    } else if (section === 'prescription-upload') {
      currentStepNum = 6
    } else if (section === 'vikriti') {
      currentStepNum = (prescriptionChoice === 'yes' ? 6 : 5) + subIndex + 1
    } else if (section === 'agni') {
      currentStepNum = (prescriptionChoice === 'yes' ? 10 : 9) + subIndex + 1
    } else if (section === 'clinical') {
      currentStepNum = 13 + subIndex + 1
    }
  } else if (mode === 'prakriti') {
    totalStepsCount = 4
    currentStepNum = subIndex + 1
  } else {
    // wellness mode
    totalStepsCount = prescriptionChoice === 'yes' ? 10 : 14
    if (section === 'prescription-choice') {
      currentStepNum = 1
    } else if (section === 'prescription-upload') {
      currentStepNum = 2
    } else if (section === 'vikriti') {
      currentStepNum = (prescriptionChoice === 'yes' ? 2 : 1) + subIndex + 1
    } else if (section === 'agni') {
      currentStepNum = (prescriptionChoice === 'yes' ? 6 : 5) + subIndex + 1
    } else if (section === 'clinical') {
      currentStepNum = 9 + subIndex + 1
    }
  }

  const progress = (currentStepNum / totalStepsCount) * 100

  // Check if current step is answered
  let isAnswered = false
  if (section === 'prakriti') {
    isAnswered = prakritiAnswers[subIndex] !== undefined
  } else if (section === 'vikriti') {
    isAnswered = vikritiAnswers[subIndex] !== undefined
  } else if (section === 'agni') {
    isAnswered = agniAnswers[subIndex] !== undefined
  } else if (section === 'clinical') {
    isAnswered = clinicalAnswers[subIndex] !== undefined
  } else if (section === 'prescription-choice') {
    isAnswered = prescriptionChoice !== null
  } else if (section === 'prescription-upload') {
    isAnswered = uploadStatus === 'ready'
  }

  const currentSelectionIndex = (() => {
    let optionChar: string | undefined
    if (section === 'prakriti') optionChar = prakritiAnswers[subIndex]
    else if (section === 'vikriti') optionChar = vikritiAnswers[subIndex]
    else if (section === 'agni') optionChar = agniAnswers[subIndex]
    else if (section === 'clinical') optionChar = clinicalAnswers[subIndex]

    if (!optionChar) return undefined
    return optionChar.charCodeAt(0) - 65 // A -> 0, B -> 1 etc.
  })()

  function handleSelectOption(index: number) {
    const char = String.fromCharCode(65 + index) // 0 -> A, 1 -> B etc.
    if (section === 'prakriti') {
      const next = [...prakritiAnswers]
      next[subIndex] = char
      setPrakritiAnswers(next)
    } else if (section === 'vikriti') {
      const next = [...vikritiAnswers]
      next[subIndex] = char
      setVikritiAnswers(next)
    } else if (section === 'agni') {
      const next = [...agniAnswers]
      next[subIndex] = char
      setAgniAnswers(next)
    } else if (section === 'clinical') {
      const next = [...clinicalAnswers]
      next[subIndex] = char
      setClinicalAnswers(next)
    }
  }

  function handleFile(f: File) {
    if (!acceptedFileTypes.includes(f.type)) {
      setUploadStatus('invalid')
      setFileInfo({ name: f.name, size: `${(f.size / 1024).toFixed(0)} KB` })
      return
    }
    setUploadStatus('uploading')
    setFileInfo({ name: f.name, size: `${(f.size / 1024).toFixed(0)} KB` })
    setTimeout(() => setUploadStatus('ready'), 1000)
  }

  function resetFile() {
    setFileInfo(null)
    setUploadStatus('idle')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Final submission API integration
  async function submitData() {
    setSection('submitting')
    try {
      if (mode === 'all' || mode === 'prakriti') {
        console.log('[QuizScreen] Submitting Prakriti baseline.')
        await AssessmentService.submitPrakriti(prakritiAnswers)
      }

      if (mode === 'all' || mode === 'wellness') {
        const isPrescription = prescriptionChoice === 'yes'
        console.log('[QuizScreen] Submitting Wellness details. Prescription branch:', isPrescription)
        await AssessmentService.submitVikritiAgniClinical({
          vikritiAnswers: isPrescription ? undefined : vikritiAnswers,
          agniAnswers: isPrescription ? undefined : agniAnswers,
          clinicalAnswers: isPrescription ? undefined : clinicalAnswers,
          prescriptionUploaded: isPrescription,
          prescriptionFileUrl: isPrescription && fileInfo ? `/prescriptions/${fileInfo.name}` : undefined,
        })
      }

      // Calculate simple dosha scores for legacy visual dashboard shell
      let vata = 33, pitta = 33, kapha = 34
      if (prakritiAnswers.length === 4) {
        let v = 0, p = 0, k = 0
        prakritiAnswers.forEach((ans) => {
          if (ans === 'A') v++
          else if (ans === 'B') p++
          else if (ans === 'C') k++
          else { v++; p++; k++; }
        })
        const total = Math.max(1, v + p + k)
        vata = Math.round((v / total) * 100)
        pitta = Math.round((p / total) * 100)
        kapha = Math.round((k / total) * 100)
      }

      onComplete({ vata, pitta, kapha })
    } catch (err: any) {
      console.error(err)
      alert('Failed to submit assessment: ' + (err.response?.data?.message || err.message))
      // Rollback to final step
      if (prescriptionChoice === 'yes') {
        setSection('agni')
        setSubIndex(3)
      } else {
        setSection('clinical')
        setSubIndex(3)
      }
    }
  }

  function next() {
    if (section === 'prakriti') {
      if (subIndex < 3) {
        setSubIndex(subIndex + 1)
      } else {
        if (mode === 'prakriti') {
          // Finished prakriti only
          submitPrakritiOnly()
        } else {
          setSection('prescription-choice')
        }
      }
    } else if (section === 'prescription-choice') {
      if (prescriptionChoice === 'yes') {
        setSection('prescription-upload')
      } else {
        setSection('vikriti')
        setSubIndex(0)
      }
    } else if (section === 'prescription-upload') {
      setSection('vikriti')
      setSubIndex(0)
    } else if (section === 'vikriti') {
      if (subIndex < 3) {
        setSubIndex(subIndex + 1)
      } else {
        setSection('agni')
        setSubIndex(0)
      }
    } else if (section === 'agni') {
      if (subIndex < 3) {
        setSubIndex(subIndex + 1)
      } else {
        if (prescriptionChoice === 'yes') {
          // Skip clinical entirely if prescription uploaded
          submitData()
        } else {
          setSection('clinical')
          setSubIndex(0)
        }
      }
    } else if (section === 'clinical') {
      if (subIndex < 3) {
        setSubIndex(subIndex + 1)
      } else {
        submitData()
      }
    }
  }

  async function submitPrakritiOnly() {
    setSection('submitting')
    try {
      await AssessmentService.submitPrakriti(prakritiAnswers)
      onComplete()
    } catch (err: any) {
      console.error(err)
      alert('Failed to submit Prakriti assessment: ' + err.message)
      setSection('prakriti')
      setSubIndex(3)
    }
  }

  function back() {
    if (section === 'prakriti') {
      if (subIndex === 0) {
        onBack()
      } else {
        setSubIndex(subIndex - 1)
      }
    } else if (section === 'prescription-choice') {
      setSection('prakriti')
      setSubIndex(3)
    } else if (section === 'prescription-upload') {
      setSection('prescription-choice')
    } else if (section === 'vikriti') {
      if (subIndex === 0) {
        if (prescriptionChoice === 'yes') {
          setSection('prescription-upload')
        } else {
          setSection('prescription-choice')
        }
      } else {
        setSubIndex(subIndex - 1)
      }
    } else if (section === 'agni') {
      if (subIndex === 0) {
        setSection('vikriti')
        setSubIndex(3)
      } else {
        setSubIndex(subIndex - 1)
      }
    } else if (section === 'clinical') {
      if (subIndex === 0) {
        setSection('agni')
        setSubIndex(3)
      } else {
        setSubIndex(subIndex - 1)
      }
    }
  }

  if (section === 'submitting') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
        <Loader2 className="size-10 animate-spin text-forest" />
        <h2 className="mt-6 font-serif text-2xl font-semibold text-forest">Saving your health parameters</h2>
        <p className="mt-2 text-sm text-label">We are structuring your data and updating your clinical baseline...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70 bg-card/70 backdrop-blur-md">
        <div className="mx-auto max-w-3xl px-6 py-4">
          <div className="flex items-center justify-between">
            <BrandLogo />
            <p className="text-xs font-medium tracking-wide text-label">
              Step {currentStepNum} of {totalStepsCount}: {categoryName || 'Onboarding'}
            </p>
          </div>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-accent">
            <div
              className="h-full rounded-full bg-forest transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Assessment progress"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16">
        {/* Prescription Choice Branch */}
        {section === 'prescription-choice' && (
          <div className="animate-fade-rise">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">Medical Upload Branch</p>
            <h1 className="mt-3 text-balance font-serif text-3xl font-semibold leading-snug text-forest md:text-[2.1rem]">
              Do you want to upload a prescription?
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-body">
              Uploading a prescription or physical health report allows us to skip Clinical Exclusion questions and configure filters automatically.
            </p>

            <div className="mt-9 space-y-3" role="radiogroup" aria-label="Prescription upload option">
              <button
                type="button"
                role="radio"
                aria-checked={prescriptionChoice === 'yes'}
                onClick={() => setPrescriptionChoice('yes')}
                className={cn(
                  'flex w-full items-start gap-4 rounded-xl border p-5 text-left transition-smooth',
                  prescriptionChoice === 'yes'
                    ? 'border-forest bg-accent shadow-sm'
                    : 'border-border bg-card hover:border-mint/60 hover:bg-accent/50',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-smooth',
                    prescriptionChoice === 'yes' ? 'border-forest bg-forest text-primary-foreground' : 'border-border text-label',
                  )}
                >
                  {prescriptionChoice === 'yes' ? <Check className="size-3.5" /> : 'A'}
                </span>
                <span>
                  <span className="block text-[15px] font-medium text-foreground">Yes, upload my prescription / report</span>
                  <span className="mt-1 block text-sm text-label">Allows skipping medical history questionnaire checkups.</span>
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={prescriptionChoice === 'no'}
                onClick={() => setPrescriptionChoice('no')}
                className={cn(
                  'flex w-full items-start gap-4 rounded-xl border p-5 text-left transition-smooth',
                  prescriptionChoice === 'no'
                    ? 'border-forest bg-accent shadow-sm'
                    : 'border-border bg-card hover:border-mint/60 hover:bg-accent/50',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-smooth',
                    prescriptionChoice === 'no' ? 'border-forest bg-forest text-primary-foreground' : 'border-border text-label',
                  )}
                >
                  {prescriptionChoice === 'no' ? <Check className="size-3.5" /> : 'B'}
                </span>
                <span>
                  <span className="block text-[15px] font-medium text-foreground">No, proceed with the questionnaire</span>
                  <span className="mt-1 block text-sm text-label">We will ask 4 quick clinical questions to filter allergens.</span>
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Prescription Document Upload Screen */}
        {section === 'prescription-upload' && (
          <div className="animate-fade-rise">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">Medical Upload</p>
            <h1 className="mt-3 text-balance font-serif text-3xl font-semibold leading-snug text-forest md:text-[2.1rem]">
              Upload your prescription file
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-body">
              Drop in a PDF or image of your medical details.
            </p>

            <div className="mt-8 card-elevated p-7">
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
                  'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-smooth',
                  dragging ? 'border-mint bg-accent' : 'border-border bg-background',
                )}
              >
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent text-forest">
                  <UploadCloud className="size-6" />
                </span>
                <p className="mt-4 font-serif text-lg font-semibold text-forest">Drag and drop file here</p>
                <p className="mt-1 text-xs text-label">PDF, PNG or JPG — up to 10 MB</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 border-border bg-card text-forest transition-smooth hover:bg-accent"
                >
                  Browse files
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) handleFile(f)
                  }}
                />
              </div>

              {fileInfo && (
                <div
                  className={cn(
                    'mt-5 flex items-center gap-4 rounded-xl border p-4 animate-fade-rise',
                    uploadStatus === 'invalid' ? 'border-nonveg bg-nonveg-tint' : 'border-border bg-card',
                  )}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent">
                    <FileText className="size-5 text-sage" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{fileInfo.name}</p>
                    <p className="mt-0.5 text-xs text-label">{fileInfo.size}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                      {uploadStatus === 'uploading' && (
                        <span className="flex items-center gap-1.5 text-sage animate-pulse">
                          <Loader2 className="size-3.5 animate-spin" /> Uploading report...
                        </span>
                      )}
                      {uploadStatus === 'ready' && (
                        <span className="flex items-center gap-1.5 text-veg">
                          <CheckCircle2 className="size-3.5" /> Validated successfully
                        </span>
                      )}
                      {uploadStatus === 'invalid' && (
                        <span className="flex items-center gap-1.5 text-nonveg">
                          <X className="size-3.5" /> Invalid file format
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetFile}
                    aria-label="Remove file"
                    className="rounded-lg p-2 text-label transition-smooth hover:bg-accent hover:text-forest"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Regular Question Rendering (Prakriti, Vikriti, Agni, Clinical) */}
        {section !== 'prescription-choice' && section !== 'prescription-upload' && (
          <div className="animate-fade-rise">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">{q.category}</p>
            <h1 className="mt-3 text-balance font-serif text-3xl font-semibold leading-snug text-forest md:text-[2.1rem]">
              {q.question}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-body">{q.helper}</p>

            <div className="mt-9 space-y-3" role="radiogroup" aria-label={q.question}>
              {q.options.map((opt, i) => {
                const active = currentSelectionIndex === i
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectOption(i)}
                    className={cn(
                      'flex w-full items-start gap-4 rounded-xl border p-5 text-left transition-smooth',
                      active
                        ? 'border-forest bg-accent shadow-sm'
                        : 'border-border bg-card hover:border-mint/60 hover:bg-accent/50',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-smooth',
                        active ? 'border-forest bg-forest text-primary-foreground' : 'border-border text-label',
                      )}
                    >
                      {active ? <Check className="size-3.5" /> : String.fromCharCode(65 + i)}
                    </span>
                    <span>
                      <span className="block text-[15px] font-medium text-foreground">{opt.label}</span>
                      <span className="mt-1 block text-sm text-label">{opt.detail}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Navigation Action Buttons */}
        <div className="mt-10 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={back}
            className="h-11 border-border bg-card px-6 text-forest transition-smooth hover:bg-accent"
          >
            <ArrowLeft className="mr-1 size-4" />
            Back
          </Button>
          <Button
            type="button"
            onClick={next}
            disabled={!isAnswered}
            className="group h-11 bg-forest px-7 text-primary-foreground transition-smooth hover:bg-sage"
          >
            {((section === 'clinical' && subIndex === 3) ||
              (section === 'agni' && subIndex === 3 && prescriptionChoice === 'yes'))
              ? 'Finish Assessment'
              : 'Next Question'}
            <ArrowRight className="ml-1 size-4 transition-smooth group-hover:translate-x-1" />
          </Button>
        </div>
      </main>
    </div>
  )
}
