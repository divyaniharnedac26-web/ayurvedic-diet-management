import client from './client'

export const FoodAiService = {
  async getMenu() {
    const response = await client.get('/food-ai/menu')
    return response.data || []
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
