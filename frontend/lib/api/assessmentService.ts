import client from './client'

export interface PrakritiSubmission {
  answers: string[]
}

export interface VikritiAgniClinicalSubmission {
  vikritiAnswers?: string[]
  agniAnswers?: string[]
  clinicalAnswers?: string[]
  prescriptionUploaded: boolean
  prescriptionFileUrl?: string
}

export const AssessmentService = {
  async submitPrakriti(answers: string[]) {
    console.log('[AssessmentService] Submitting Prakriti payload:', { answers })
    const response = await client.post('/patients/assessment/prakriti', { answers })
    return response.data
  },

  async submitVikritiAgniClinical(payload: VikritiAgniClinicalSubmission) {
    console.log('[AssessmentService] Submitting Vikriti/Agni/Clinical payload:', payload)
    const response = await client.post('/patients/assessment/vikriti-agni-clinical', payload)
    return response.data
  },

  async getLatest() {
    const response = await client.get('/patients/assessment/latest')
    return response.data
  }
}
