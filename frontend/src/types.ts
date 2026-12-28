export interface FuelRequest {
  aircraft: string
  distance_km: number
  mass_kg: number
  tas_kt: number
  altitude_ft: number
  payload_tonnes: number
  fuel_price_per_kg: number
}

export interface EngineResult {
  model: string
  fuel_kg: number
  status: string
  notes: string
}

export interface FuelResponse {
  aircraft: string
  distance_km: number
  cruise_duration_minutes: number
  openap_fuel_flow_kg_s: number
  openap: EngineResult
  jetfuelburn: EngineResult | null
  fuel_price_per_kg: number
  estimated_fuel_cost: number
  estimated_co2_kg: number
  methodology_warning: string
}

// Optimisation request
export interface OptimizeRequest {
  aircraft: string
  distance_km: number
  mass_kg: number
  altitude_ft: number
  min_tas_kt: number
  max_tas_kt: number
}

// Optimisation response
export interface OptimizeResponse {
  aircraft: string
  selected_tas_kt: number
  estimated_cruise_fuel_kg: number
  baseline_tas_kt: number
  baseline_fuel_kg: number
  estimated_saving_kg: number
  estimated_saving_percent: number
  method: string
  limitation: string
}

// Agent workflow request
export interface AgentWorkflowRequest {
  fuel_request: FuelRequest
  optimisation_request: OptimizeRequest
}

// Validation check
export interface ValidationCheck {
  check: string
  passed: boolean
  message: string
}

// Validation report
export interface ValidationReport {
  agent: string
  status: string
  overall_status: string
  checks: ValidationCheck[]
  warnings: string[]
}

// Emissions analysis
export interface EmissionsAnalysis {
  agent: string
  status: string
  aircraft: string
  openap_co2_kg: number
  jetfuelburn_co2_kg: number | null
  methodology: string
  warning: string
}

// Individual agent result
export interface AgentResult<T> {
  agent: string
  status: string
  analysis: T
}

// Complete agent workflow response
export interface AgentWorkflowResponse {
  platform: string
  orchestrator: string
  workflow_status: string
  agents_executed: string[]
  fuel_analysis: AgentResult<FuelResponse>
  optimisation_analysis: AgentResult<OptimizeResponse>
  emissions_analysis: EmissionsAnalysis
  validation_report: ValidationReport
  final_status: string
  disclaimer: string
}
