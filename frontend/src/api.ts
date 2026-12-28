
import axios from 'axios'

import type {
  FuelRequest,
  FuelResponse,
  AgentWorkflowRequest,
  AgentWorkflowResponse,
} from './types'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  timeout: 30000,
})

// Existing fuel estimation API
export async function estimateFuel(
  payload: FuelRequest
): Promise<FuelResponse> {
  const { data } = await api.post<FuelResponse>(
    '/api/v1/fuel/estimate',
    payload
  )

  return data
}

// New multi-agent workflow API
export async function runAgentWorkflow(
  payload: AgentWorkflowRequest
): Promise<AgentWorkflowResponse> {
  const { data } = await api.post<AgentWorkflowResponse>(
    '/api/v1/agents/analyze',
    payload
  )

  return data
}
