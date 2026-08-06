import type { DietType } from '@/lib/ayur-data'

export type UserProfile = {
  name: string
  email: string
  password?: string
  dateOfBirth: string
  gender: string
  height: string
  weight: string
  diet: DietType
  country: string
  state: string
  city: string
  season: string
  method: 'quiz' | 'upload' | null
  planScope: string
  dosha: { vata: number; pitta: number; kapha: number }
  ongoingTreatments: string
  allergies: string[]
}

export const emptyProfile: UserProfile = {
  name: '',
  email: '',
  password: '',
  dateOfBirth: '',
  gender: '',
  height: '',
  weight: '',
  diet: 'veg',
  country: '',
  state: '',
  city: '',
  season: '',
  method: null,
  planScope: '7-Day Weekly Rhythm Plan',
  dosha: { vata: 42, pitta: 36, kapha: 22 },
  ongoingTreatments: '',
  allergies: [],
}
