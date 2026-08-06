import client from './client'

export interface DailyMetrics {
  date?: string
  waterIntakeMl?: number
  waterTargetMl?: number
  stepsWalked?: number
  stepsTarget?: number
  sleepHours?: number
  sleepTargetHours?: number
  meditationMins?: number
  meditationTargetMins?: number
  adherencePercentage?: number
}

export const ProgressService = {
  async getToday(): Promise<DailyMetrics> {
    const response = await client.get('/progress/today')
    return response.data
  },

  async logProgress(data: DailyMetrics): Promise<DailyMetrics> {
    const response = await client.post('/progress/log', data)
    return response.data
  },

  async getHistory(days = 7): Promise<DailyMetrics[]> {
    const response = await client.get(`/progress/history?days=${days}`)
    return response.data || []
  }
}
