import axios from 'axios'

const client = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request Interceptor: Attach bearer token
client.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken')
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response Interceptor: Handle token refresh on 401
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    // Check if error is 401 Unauthorized and not already retried
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null
      
      if (refreshToken) {
        try {
          // Attempt token refresh call
          const response = await axios.post('/api/v1/auth/refresh', { refreshToken })
          const newAccessToken = response.data.accessToken
          
          if (typeof window !== 'undefined') {
            localStorage.setItem('accessToken', newAccessToken)
          }
          
          // Re-trigger the original request with the fresh token
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`
          return client(originalRequest)
        } catch (refreshError) {
          // Refresh token has expired or is invalid, force logout
          if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken')
            localStorage.removeItem('refreshToken')
            window.location.href = '/'
          }
          return Promise.reject(refreshError)
        }
      } else {
        // No refresh token available, force logout
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          window.location.href = '/'
        }
      }
    }
    
    // Format error response messages cleanly for caller UI displays
    const message = error.response?.data?.message || 'An unexpected error occurred.'
    return Promise.reject(new Error(message))
  }
)

export default client
