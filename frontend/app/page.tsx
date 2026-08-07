'use client'

import { useState, useEffect } from 'react'
import { LandingScreen } from '@/components/screens/landing-screen'
import { AuthScreen } from '@/components/screens/auth-screen'
import { ClimateScreen } from '@/components/screens/climate-screen'
import { MethodScreen } from '@/components/screens/method-screen'
import { QuizScreen } from '@/components/screens/quiz-screen'
import { UploadScreen } from '@/components/screens/upload-screen'
import { DurationScreen } from '@/components/screens/duration-screen'
import { LoaderScreen } from '@/components/screens/loader-screen'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { emptyProfile, type UserProfile } from '@/lib/types'

// Import backend API services
import { AuthService } from '@/lib/api/authService'
import { AssessmentService } from '@/lib/api/assessmentService'
import { FoodAiService } from '@/lib/api/foodAiService'

type Step = 'landing' | 'auth' | 'climate' | 'method' | 'quiz' | 'upload' | 'duration' | 'loading' | 'dashboard' | 'quiz-prakriti' | 'quiz-wellness'

export default function Page() {
  const [step, setStep] = useState<Step>('landing')
  const [profile, setProfile] = useState<UserProfile>(emptyProfile)
  const [renderTrigger, setRenderTrigger] = useState(0)
  const [plan, setPlan] = useState<any>(null)

  const forceRender = () => setRenderTrigger((prev) => prev + 1)
  const update = (patch: Partial<UserProfile>) => setProfile((p) => ({ ...p, ...patch }))

  const refreshProfile = async () => {
    try {
      const me = await AuthService.getMyProfile()
      if (!me) return
      const vata = me.assessmentResult?.prakriti?.vata || me.assessmentResult?.vataScore || 33
      const pitta = me.assessmentResult?.prakriti?.pitta || me.assessmentResult?.pittaScore || 33
      const kapha = me.assessmentResult?.prakriti?.kapha || me.assessmentResult?.kaphaScore || 34
      update({
        fullName: me.firstName + ' ' + me.lastName,
        email: me.email,
        dateOfBirth: me.dateOfBirth,
        gender: me.gender,
        height: me.heightCm,
        weight: me.weightKg,
        country: me.country || 'India',
        state: me.state || '',
        city: me.city || '',
        season: me.assessmentResult?.season || 'Vasanta (Spring)',
        planScope: me.goal || '7-Day Weekly Rhythm Plan',
        dosha: { vata, pitta, kapha },
        allergies: me.allergies || [],
      })
    } catch (e) {
      console.error('Failed to refresh profile:', e)
    }
  }

  // Try to load active user profile on mount
  useEffect(() => {
    const initSession = async () => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('accessToken')
        if (token) {
          try {
            const me = await AuthService.getMyProfile()
            if (!me) return
            const vata = me.assessmentResult?.prakriti?.vata || me.assessmentResult?.vataScore || 33
            const pitta = me.assessmentResult?.prakriti?.pitta || me.assessmentResult?.pittaScore || 33
            const kapha = me.assessmentResult?.prakriti?.kapha || me.assessmentResult?.kaphaScore || 34

            // Reconstruct name/dateOfBirth/gender from cached user details
            const cachedUserStr = localStorage.getItem('user_details')
            const cachedUser = cachedUserStr ? JSON.parse(cachedUserStr) : {}

            setProfile({
              name: cachedUser.name || '',
              email: cachedUser.email || '',
              dateOfBirth: cachedUser.dateOfBirth || '1990-01-01',
              gender: cachedUser.gender || 'Female',
              height: String(me.heightCm || 170),
              weight: String(me.weightKg || 60),
              diet: me.foodPreference === 'Non-Vegetarian' ? 'nonveg' : 'veg',
              country: me.country || 'India',
              state: me.state || '',
              city: me.city || '',
              season: me.assessmentResult?.season || 'Vasanta (Spring)',
              method: 'quiz',
              planScope: me.goal || '7-Day Weekly Rhythm Plan',
              dosha: { vata, pitta, kapha },
              ongoingTreatments: '',
              allergies: me.allergies || [],
            })

            if (me.hasCompletedAssessment) {
              setStep('dashboard')
            } else {
              setStep('landing')
            }
          } catch (e) {
            console.error('Failed to load session:', e)
          }
        }
      }
    }
    initSession()
  }, [])

  // Fetch dynamic plan when dashboard loads
  useEffect(() => {
    if (step === 'dashboard') {
      const loadPlan = async () => {
        try {
          const planData = await FoodAiService.getPlan()
          setPlan(planData)
        } catch (err) {
          console.error('Failed to load dynamic plan:', err)
        }
      }
      loadPlan()
    }
  }, [step, profile.planScope, profile.city, profile.season])



  const handleSignUp = async () => {
    try {
      const authData = await AuthService.register(profile, profile.password)
      
      const userDetails = {
        name: profile.name,
        email: profile.email,
        gender: profile.gender,
        dateOfBirth: profile.dateOfBirth,
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('user_details', JSON.stringify(userDetails))
      }

      setStep('climate')
    } catch (err: any) {
      alert('Registration failed: ' + err.message)
    }
  }

  const handleSignIn = async () => {
    try {
      const authData = await AuthService.login({ email: profile.email, password: profile.password })
      
      const userDetails = {
        name: `${authData.firstName} ${authData.lastName}`,
        email: authData.email,
        gender: authData.gender,
        dateOfBirth: authData.dateOfBirth,
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('user_details', JSON.stringify(userDetails))
      }

      const me = await AuthService.getMyProfile()
      if (!me) return
      const vata = me.assessmentResult?.prakriti?.vata || me.assessmentResult?.vataScore || 33
      const pitta = me.assessmentResult?.prakriti?.pitta || me.assessmentResult?.pittaScore || 33
      const kapha = me.assessmentResult?.prakriti?.kapha || me.assessmentResult?.kaphaScore || 34

      update({
        name: userDetails.name,
        email: userDetails.email,
        dateOfBirth: userDetails.dateOfBirth || '1990-01-01',
        gender: userDetails.gender || 'Female',
        height: String(me.heightCm || 170),
        weight: String(me.weightKg || 60),
        diet: me.foodPreference === 'Non-Vegetarian' ? 'nonveg' : 'veg',
        country: me.country || 'India',
        state: me.state || '',
        city: me.city || '',
        season: me.assessmentResult?.season || 'Vasanta (Spring)',
        planScope: me.goal || '7-Day Weekly Rhythm Plan',
        dosha: { vata, pitta, kapha },
        allergies: me.allergies || [],
      })

      if (me.hasCompletedAssessment) {
        setStep('dashboard')
      } else {
        setStep('climate')
      }
    } catch (err: any) {
      alert('Login failed: ' + err.message)
    }
  }

  const handleClimateSave = async () => {
    try {
      await AuthService.updateUserProfile(profile)
      setStep('quiz')
    } catch (err: any) {
      alert('Failed to save location: ' + err.message)
    }
  }

  const handleAssessed = async (dosha: UserProfile['dosha'] | undefined) => {
    try {
      if (dosha) {
        update({ dosha })
      }
      setStep('duration')
    } catch (err: any) {
      console.error(err)
      alert('Failed to save assessment: ' + err.message)
    }
  }

  const handleDurationSave = async () => {
    try {
      await AuthService.updateUserProfile(profile)
      setStep('loading')
    } catch (err: any) {
      alert('Failed to save duration settings: ' + err.message)
    }
  }

  const handleProfileUpdate = async (patch: Partial<UserProfile>) => {
    const nextProfile = { ...profile, ...patch }
    update(patch)
    try {
      await AuthService.updateUserProfile(nextProfile)
    } catch (err) {
      console.error('Failed to sync profile update downstream:', err)
    }
  }

  const handleSignOut = async () => {
    try {
      await AuthService.logout()
    } catch (e) {}
    setProfile(emptyProfile)
    setStep('landing')
  }

  return (
    <div key={`${step}-${renderTrigger}`} className="animate-fade-rise">
      {step === 'landing' && (
        <LandingScreen
          onStart={() => {
            if (profile.email) {
              setStep('climate')
            } else {
              setStep('auth')
            }
          }}
        />
      )}

      {step === 'auth' && (
        <AuthScreen
          profile={profile}
          onUpdate={update}
          onSignUp={handleSignUp}
          onSignIn={handleSignIn}
          onBack={() => setStep('landing')}
        />
      )}

      {step === 'climate' && (
        <ClimateScreen
          profile={profile}
          onUpdate={update}
          onContinue={handleClimateSave}
          onBack={() => setStep('auth')}
        />
      )}

      {step === 'method' && (
        <MethodScreen
          onSelect={(method) => {
            update({ method })
            setStep(method)
          }}
          onBack={() => setStep('climate')}
        />
      )}

      {step === 'quiz' && <QuizScreen mode="all" onComplete={handleAssessed} onBack={() => setStep('climate')} />}

      {step === 'quiz-prakriti' && (
        <QuizScreen
          mode="prakriti"
          onComplete={async () => {
            await refreshProfile()
            setStep('dashboard')
          }}
          onBack={() => setStep('dashboard')}
        />
      )}

      {step === 'quiz-wellness' && (
        <QuizScreen
          mode="wellness"
          onComplete={async () => {
            await refreshProfile()
            setStep('dashboard')
          }}
          onBack={() => setStep('dashboard')}
        />
      )}

      {step === 'upload' && (
        <UploadScreen
          onComplete={async (dosha) => {
            await handleAssessed(dosha)
          }}
          onBack={() => setStep('climate')}
        />
      )}

      {step === 'duration' && (
        <DurationScreen
          value={profile.planScope}
          onSelect={(planScope) => update({ planScope })}
          onContinue={handleDurationSave}
          onBack={() => setStep('climate')}
        />
      )}

      {step === 'loading' && <LoaderScreen onDone={() => setStep('dashboard')} />}

      {step === 'dashboard' && (
        <DashboardShell
          profile={profile}
          plan={plan}
          onUpdate={handleProfileUpdate}
          onRetakePrakriti={() => setStep('quiz-prakriti')}
          onRetakeWellness={() => setStep('quiz-wellness')}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  )
}
