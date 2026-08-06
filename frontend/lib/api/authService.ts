import client from './client'

export const AuthService = {
  async register(profile: any, password?: string) {
    // Split Full Name into firstName and lastName
    const nameParts = (profile.name || '').trim().split(/\s+/)
    const firstName = nameParts[0] || 'First'
    const lastName = nameParts.slice(1).join(' ') || 'Last'

    // Map UserProfile shape to backend registration DTO
    const registerPayload = {
      firstName,
      lastName,
      email: profile.email,
      password: password || profile.password,
      gender: profile.gender || 'Female',
      dateOfBirth: profile.dateOfBirth || '1990-01-01',
      height: Number(profile.height) || 170,
      weight: Number(profile.weight) || 60,
      country: profile.country || 'India',
      dietaryPreference: profile.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian',
      allergies: profile.allergies || [],
    }

    console.log('[FRONTEND] Sending registration payload:', JSON.stringify(registerPayload, null, 2))
    const response = await client.post('/auth/register', registerPayload)
    const { accessToken, refreshToken } = response.data
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    }
    return response.data
  },

  async login(credentials: any) {
    const response = await client.post('/auth/login', credentials)
    const { accessToken, refreshToken } = response.data
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    }
    return response.data
  },

  async getMyProfile() {
    try {
      const response = await client.get('/patients/profile/me')
      return response.data
    } catch (err) {
      console.warn('[AuthService] Failed to load my profile:', err)
      return null
    }
  },

  async getPatientContext() {
    const response = await client.get('/patients/profile/context')
    return response.data
  },

  async updateUserProfile(profile: any) {
    // Map UserProfile shape to backend patient profile update DTO (PatientProfileDTO)
    const updatePayload = {
      heightCm: Number(profile.height) || 170,
      weightKg: Number(profile.weight) || 60,
      activityLevel: 'Moderate', // Required constraint by DTO
      foodPreference: profile.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian',
      goal: profile.planScope || '7-Day Weekly Rhythm Plan',
      country: profile.country || 'India',
      state: profile.state || '',
      city: profile.city || '',
    }
    console.log('[FRONTEND] Updating patient profile:', JSON.stringify(updatePayload, null, 2))
    const response = await client.post('/patients/profile/me', updatePayload)
    return response.data
  },

  async logout() {
    try {
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
      if (refreshToken) {
        await client.post('/auth/logout', { refreshToken })
      }
    } catch (e) {
      console.error('Logout error:', e)
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
      }
    }
  }
}
