import client from './client'

export const FoodAiService = {
  async getMenu(dietary?: string, mealType?: string, page = 0, size = 40) {
    let url = `/food-ai/menu?page=${page}&size=${size}`
    if (dietary) url += `&diet=${dietary}`
    if (mealType && mealType !== 'All') url += `&mealType=${encodeURIComponent(mealType)}`
    const response = await client.get(url)
    return response.data || []
  },

  async getPlan() {
    const response = await client.get('/food-ai/plan')
    return response.data
  },

  async getRecipeRecommendation(recipeId: number | string) {
    const response = await client.post(`/food-ai/recommend/${recipeId}`)
    return response.data
  },

  async getBatchRecommendations(recipeIds: number[]) {
    const response = await client.post('/food-ai/recommend/batch', recipeIds)
    return response.data
  },

  async getRecommendationHistory() {
    const response = await client.get('/food-ai/recommend/history')
    return response.data || []
  }
}
