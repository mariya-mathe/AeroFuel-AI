
import { useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Plane,
  Leaf,
  Fuel,
  Gauge,
  Zap,
  Bot,
  CheckCircle2,
  AlertTriangle,
  Play,
  ShieldCheck,
} from 'lucide-react'

import { estimateFuel, runAgentWorkflow } from './api'

import type {
  FuelRequest,
  FuelResponse,
  AgentWorkflowResponse,
} from './types'

const initial: FuelRequest = {
  aircraft: 'A320',
  distance_km: 1800,
  mass_kg: 60000,
  tas_kt: 250,
  altitude_ft: 30000,
  payload_tonnes: 18,
  fuel_price_per_kg: 1.1,
}

function Metric({
  label,
  value,
  unit,
  icon: Icon,
}: {
  label: string
  value: string
  unit?: string
  icon: typeof Fuel
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <Icon size={18} />
      </div>
      <div className="metric-value">
        {value} <small>{unit}</small>
      </div>
    </div>
  )
}

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return 'N/A'

  return value.toLocaleString(undefined, {
    maximumFractionDigits: 2,
  })
}

export default function App() {
  const [form, setForm] = useState(initial)

  const [result, setResult] = useState<FuelResponse | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Dashboard navigation
  const [activeView, setActiveView] = useState<
  'flight' | 'agents' | 'fuel' | 'optimisation' | 'sustainability'
>('flight')

  // Agent workflow state
  const [agentResult, setAgentResult] =
    useState<AgentWorkflowResponse | null>(null)

  const [agentError, setAgentError] = useState('')
  const [agentLoading, setAgentLoading] = useState(false)

  // Optimisation speed range
  const [minSpeed, setMinSpeed] = useState(220)
  const [maxSpeed, setMaxSpeed] = useState(280)

  const update = (key: keyof FuelRequest, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: key === 'aircraft' ? value : Number(value),
    }))
  }

  async function runEstimate(event: React.FormEvent) {
    event.preventDefault()

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await estimateFuel(form)
      setResult(response)
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
        err?.message ||
        'Unable to calculate. Check that the API is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Run all four specialist agents through the Operations Manager
  async function runAgents() {
    setAgentLoading(true)
    setAgentError('')
    setAgentResult(null)

    try {
      const response = await runAgentWorkflow({
        fuel_request: form,
        optimisation_request: {
          aircraft: form.aircraft,
          distance_km: form.distance_km,
          mass_kg: form.mass_kg,
          altitude_ft: form.altitude_ft,
          min_tas_kt: minSpeed,
          max_tas_kt: maxSpeed,
        },
      })

      setAgentResult(response)
    } catch (err: any) {
      setAgentError(
        err?.response?.data?.detail ||
        err?.message ||
        'Unable to execute the agent workflow. Check that the backend is running.'
      )
    } finally {
      setAgentLoading(false)
    }
  }

  const agents = [
    {
      name: 'Fuel Analysis Agent',
      description: 'Calculates fuel consumption using the existing fuel models.',
      icon: Fuel,
      status: agentResult?.fuel_analysis.status,
    },
    {
      name: 'Optimisation Agent',
      description: 'Searches for the lowest estimated cruise fuel consumption.',
      icon: Gauge,
      status: agentResult?.optimisation_analysis.status,
    },
    {
      name: 'Emissions Agent',
      description: 'Analyses estimated combustion CO₂ emissions.',
      icon: Leaf,
      status: agentResult?.emissions_analysis.status,
    },
    {
      name: 'Validation Agent',
      description: 'Checks model outputs and identifies potential concerns.',
      icon: ShieldCheck,
      status: agentResult?.validation_report.status,
    },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Plane size={20} />
          </div>
          <span>
            AEROFUEL<span className="brand-ai"> AI</span>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          <button
            type="button"
            className={`nav-item ${activeView === 'flight' ? 'active' : ''}`}
            onClick={() => setActiveView('flight')}
          >
            <BarChart3 size={17} />
            Flight intelligence
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'agents' ? 'active' : ''}`}
            onClick={() => setActiveView('agents')}
          >
            <Bot size={17} />
            Agent Centre
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'fuel' ? 'active' : ''}`}
            onClick={() => setActiveView('fuel')}
          >
            <Fuel size={17} />
            Fuel analysis
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'optimisation' ? 'active' : ''}`}
            onClick={() => setActiveView('optimisation')}
          >
            <Activity size={17} />
            Optimisation lab
          </button>

          <button
            type="button"
            className={`nav-item ${activeView === 'sustainability' ? 'active' : ''}`}
            onClick={() => setActiveView('sustainability')}
          >
            <Leaf size={17} />
            Sustainability
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          Modelling API <span>Prototype</span>
        </div>
      </aside>

      <main className="main-content">

        {activeView === 'flight' ? (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">AIRLINE OPERATIONS / ANALYTICS</span>
                <h1>Flight intelligence</h1>
              </div>

              <div className="topbar-right">
                <span className="live-pill">
                  <i /> ENGINE READY TO TEST
                </span>
                <div className="avatar">AF</div>
              </div>
            </header>

            <section className="hero">
              <div>
                <div className="hero-kicker">
                  <Zap size={14} /> FUEL PERFORMANCE WORKSPACE
                </div>

                <h2>
                  Make every flight
                  <br />
                  <em>more efficient.</em>
                </h2>

                <p>
                  Model cruise fuel scenarios, compare calculation engines
                  and explore operational trade-offs.
                </p>
              </div>

              <div className="hero-art">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <Plane size={76} strokeWidth={1} />
              </div>
            </section>

            <section className="section-heading">
              <div>
                <span className="eyebrow">SCENARIO BUILDER</span>
                <h3>Configure a flight</h3>
              </div>

              <span className="section-note">
                Steady-cruise research estimate
              </span>
            </section>

            <div className="workspace-grid">
              <form className="panel form-panel" onSubmit={runEstimate}>
                <div className="panel-title">
                  <div className="panel-icon">
                    <Plane size={17} />
                  </div>

                  <div>
                    <strong>Flight parameters</strong>
                    <small>Define the aircraft and cruise conditions</small>
                  </div>
                </div>

                <div className="field-grid">
                  <label className="field wide">
                    Aircraft type

                    <select
                      value={form.aircraft}
                      onChange={(e) => update('aircraft', e.target.value)}
                    >
                      <option value="A320">Airbus A320</option>
                      <option value="A321">Airbus A321</option>
                      <option value="B738">Boeing 737-800 (B738)</option>
                      <option value="A319">Airbus A319</option>
                    </select>
                  </label>

                  <label className="field">
                    Route distance <span>km</span>
                    <input
                      type="number"
                      min="2"
                      value={form.distance_km}
                      onChange={(e) => update('distance_km', e.target.value)}
                      required
                    />
                  </label>

                  <label className="field">
                    Aircraft mass <span>kg</span>
                    <input
                      type="number"
                      min="1001"
                      value={form.mass_kg}
                      onChange={(e) => update('mass_kg', e.target.value)}
                      required
                    />
                  </label>

                  <label className="field">
                    True airspeed <span>kt</span>
                    <input
                      type="number"
                      min="81"
                      value={form.tas_kt}
                      onChange={(e) => update('tas_kt', e.target.value)}
                      required
                    />
                  </label>

                  <label className="field">
                    Cruise altitude <span>ft</span>
                    <input
                      type="number"
                      min="0"
                      value={form.altitude_ft}
                      onChange={(e) => update('altitude_ft', e.target.value)}
                      required
                    />
                  </label>

                  <label className="field">
                    Payload <span>tonnes</span>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={form.payload_tonnes}
                      onChange={(e) => update('payload_tonnes', e.target.value)}
                    />
                  </label>

                  <label className="field">
                    Fuel price <span>/ kg</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.fuel_price_per_kg}
                      onChange={(e) => update('fuel_price_per_kg', e.target.value)}
                    />
                  </label>
                </div>

                <button className="primary-button" disabled={loading}>
                  {loading ? 'Running model…' : 'Run fuel analysis'}
                  <ArrowUpRight size={17} />
                </button>

                {error && <div className="error-box">{error}</div>}
              </form>

              <div className="results-column">
                <div className="panel result-panel">
                  <div className="panel-title">
                    <div className="panel-icon green">
                      <Gauge size={17} />
                    </div>

                    <div>
                      <strong>Scenario output</strong>
                      <small>Live calculation response</small>
                    </div>

                    <span className="result-tag">
                      {result ? 'CALCULATED' : 'AWAITING INPUT'}
                    </span>
                  </div>

                  {result ? (
                    <>
                      <div className="primary-result">
                        <span>OPENAP ESTIMATED CRUISE FUEL</span>

                        <strong>
                          {formatNumber(result.openap.fuel_kg)}
                          <small> kg</small>
                        </strong>

                        <div>
                          {result.openap_fuel_flow_kg_s.toFixed(3)} kg/s ·{' '}
                          {result.cruise_duration_minutes.toFixed(1)} min cruise
                        </div>
                      </div>

                      <div className="result-metrics">
                        <Metric
                          label="Estimated fuel cost"
                          value={formatNumber(result.estimated_fuel_cost)}
                          unit="currency units"
                          icon={Fuel}
                        />

                        <Metric
                          label="Combustion CO₂"
                          value={formatNumber(result.estimated_co2_kg)}
                          unit="kg"
                          icon={Leaf}
                        />
                      </div>

                      <div className="engine-compare">
                        <div>
                          <span>JETFUELBURN / YANTO</span>

                          <strong>
                            {result.jetfuelburn
                              ? `${formatNumber(result.jetfuelburn.fuel_kg)} kg`
                              : 'Not available'}
                          </strong>

                          <small>
                            {result.jetfuelburn?.notes ||
                              'This model may not support the selected aircraft or payload.'}
                          </small>
                        </div>
                      </div>

                      <div className="warning-box">
                        {result.methodology_warning}
                      </div>
                    </>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <Activity size={24} />
                      </div>

                      <strong>Your analysis will appear here</strong>

                      <p>
                        Enter flight parameters and run the model to calculate
                        a cruise-only scenario.
                      </p>
                    </div>
                  )}
                </div>

                <div className="insight-card">
                  <div className="insight-icon">
                    <Zap size={17} />
                  </div>

                  <div>
                    <strong>Decision intelligence, not just numbers</strong>
                    <p>
                      Use the Agent Centre to run fuel analysis, optimisation,
                      emissions analysis and validation together.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : activeView === 'agents' ? (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">AEROFUEL AI / MULTI-AGENT SYSTEM</span>
                <h1>Agent Centre</h1>
              </div>

              <div className="topbar-right">
                <span className="live-pill">
                  <i /> AGENT WORKFLOW READY
                </span>
                <div className="avatar">AF</div>
              </div>
            </header>

            <section className="agent-hero">
              <div>
                <div className="hero-kicker">
                  <Bot size={15} /> MULTI-AGENT INTELLIGENCE
                </div>

                <h2>
                  Meet your flight
                  <br />
                  <em>intelligence team.</em>
                </h2>

                <p>
                  Four specialist agents work together under the AeroFuel AI
                  Operations Manager to analyse a flight scenario.
                </p>
              </div>
            </section>

            <section className="section-heading">
              <div>
                <span className="eyebrow">SPECIALIST AGENTS</span>
                <h3>Your AI agent team</h3>
              </div>

              <span className="section-note">
                {agentResult
                  ? `${agentResult.agents_executed.length} agents executed`
                  : 'Ready for execution'}
              </span>
            </section>

            <div className="agent-grid">
              {agents.map((agent) => {
                const Icon = agent.icon

                return (
                  <div className="panel agent-card" key={agent.name}>
                    <div className="agent-card-top">
                      <div className="agent-icon">
                        <Icon size={21} />
                      </div>

                      <span className={`agent-status ${agent.status === 'completed' ? 'completed' : ''}`}>
                        {agent.status === 'completed'
                          ? 'COMPLETED'
                          : agentLoading
                            ? 'RUNNING'
                            : 'READY'}
                      </span>
                    </div>

                    <strong>{agent.name}</strong>
                    <p>{agent.description}</p>
                  </div>
                )
              })}
            </div>

            <section className="section-heading">
              <div>
                <span className="eyebrow">WORKFLOW CONFIGURATION</span>
                <h3>Run your agent team</h3>
              </div>
            </section>

            <div className="panel agent-config">
              <div className="panel-title">
                <div className="panel-icon">
                  <Plane size={17} />
                </div>

                <div>
                  <strong>Selected flight scenario</strong>
                  <small>
                    These parameters come from your Flight Intelligence page.
                  </small>
                </div>
              </div>

              <div className="agent-scenario-grid">
                <div>
                  <span>Aircraft</span>
                  <strong>{form.aircraft}</strong>
                </div>

                <div>
                  <span>Distance</span>
                  <strong>{formatNumber(form.distance_km)} km</strong>
                </div>

                <div>
                  <span>Aircraft mass</span>
                  <strong>{formatNumber(form.mass_kg)} kg</strong>
                </div>

                <div>
                  <span>Altitude</span>
                  <strong>{formatNumber(form.altitude_ft)} ft</strong>
                </div>
              </div>

              <div className="speed-range">
                <label className="field">
                  Minimum optimisation speed <span>kt</span>
                  <input
                    type="number"
                    min="81"
                    max="549"
                    value={minSpeed}
                    onChange={(e) => setMinSpeed(Number(e.target.value))}
                  />
                </label>

                <label className="field">
                  Maximum optimisation speed <span>kt</span>
                  <input
                    type="number"
                    min="82"
                    max="600"
                    value={maxSpeed}
                    onChange={(e) => setMaxSpeed(Number(e.target.value))}
                  />
                </label>
              </div>

              <p className="agent-hint">
                You can change the flight parameters on the Flight Intelligence
                page before running the agents.
              </p>

              <button
                className="primary-button agent-run-button"
                onClick={runAgents}
                disabled={agentLoading || minSpeed >= maxSpeed}
              >
                <Play size={17} />
                {agentLoading ? 'Executing agent workflow…' : 'Run all agents'}
                <ArrowUpRight size={17} />
              </button>

              {minSpeed >= maxSpeed && (
                <div className="error-box">
                  Maximum speed must be greater than minimum speed.
                </div>
              )}

              {agentError && (
                <div className="error-box">{agentError}</div>
              )}
            </div>

            {agentResult && (
              <>
                <section className="section-heading">
                  <div>
                    <span className="eyebrow">AGENT EXECUTION RESULTS</span>
                    <h3>Analysis report</h3>
                  </div>

                  <span className="result-tag">WORKFLOW COMPLETED</span>
                </section>

                <div className="agent-result-grid">
                  <div className="panel agent-result-card">
                    <div className="panel-title">
                      <div className="panel-icon green">
                        <Fuel size={17} />
                      </div>

                      <div>
                        <strong>Fuel Analysis</strong>
                        <small>Fuel Analysis Agent</small>
                      </div>
                    </div>

                    <div className="agent-big-number">
                      {formatNumber(
                        agentResult.fuel_analysis.analysis.openap.fuel_kg
                      )}
                      <small> kg</small>
                    </div>

                    <p>OpenAP estimated cruise fuel</p>

                    <div className="agent-detail-row">
                      <span>JetFuelBurn</span>
                      <strong>
                        {formatNumber(
                          agentResult.fuel_analysis.analysis.jetfuelburn?.fuel_kg
                        )}{' '}
                        kg
                      </strong>
                    </div>

                    <div className="agent-detail-row">
                      <span>Estimated fuel cost</span>
                      <strong>
                        {formatNumber(
                          agentResult.fuel_analysis.analysis.estimated_fuel_cost
                        )}
                      </strong>
                    </div>
                  </div>

                  <div className="panel agent-result-card">
                    <div className="panel-title">
                      <div className="panel-icon green">
                        <Gauge size={17} />
                      </div>

                      <div>
                        <strong>Optimisation</strong>
                        <small>Optimisation Agent</small>
                      </div>
                    </div>

                    <div className="agent-big-number">
                      {formatNumber(
                        agentResult.optimisation_analysis.analysis.selected_tas_kt
                      )}
                      <small> kt</small>
                    </div>

                    <p>Selected speed within the search range</p>

                    <div className="agent-detail-row">
                      <span>Estimated fuel saving</span>
                      <strong>
                        {formatNumber(
                          agentResult.optimisation_analysis.analysis.estimated_saving_kg
                        )}{' '}
                        kg
                      </strong>
                    </div>

                    <div className="agent-detail-row">
                      <span>Estimated saving percentage</span>
                      <strong>
                        {formatNumber(
                          agentResult.optimisation_analysis.analysis.estimated_saving_percent
                        )}%
                      </strong>
                    </div>
                  </div>

                  <div className="panel agent-result-card">
                    <div className="panel-title">
                      <div className="panel-icon green">
                        <Leaf size={17} />
                      </div>

                      <div>
                        <strong>Emissions Analysis</strong>
                        <small>Emissions Agent</small>
                      </div>
                    </div>

                    <div className="agent-big-number">
                      {formatNumber(
                        agentResult.emissions_analysis.openap_co2_kg
                      )}
                      <small> kg</small>
                    </div>

                    <p>OpenAP combustion CO₂ estimate</p>

                    <div className="agent-detail-row">
                      <span>JetFuelBurn CO₂</span>
                      <strong>
                        {formatNumber(
                          agentResult.emissions_analysis.jetfuelburn_co2_kg
                        )}{' '}
                        kg
                      </strong>
                    </div>

                    <div className="agent-note">
                      {agentResult.emissions_analysis.methodology}
                    </div>
                  </div>
                </div>

                <section className="section-heading">
                  <div>
                    <span className="eyebrow">QUALITY CONTROL</span>
                    <h3>Validation report</h3>
                  </div>

                  <span
                    className={`result-tag ${
                      agentResult.final_status === 'passed'
                        ? 'validation-passed'
                        : 'validation-review'
                    }`}
                  >
                    {agentResult.final_status.replace('_', ' ').toUpperCase()}
                  </span>
                </section>

                <div className="panel validation-panel">
                  {agentResult.validation_report.checks.map((check, index) => (
                    <div className="validation-row" key={`${check.check}-${index}`}>
                      {check.passed ? (
                        <CheckCircle2 size={19} />
                      ) : (
                        <AlertTriangle size={19} />
                      )}

                      <div>
                        <strong>{check.check}</strong>
                        <p>{check.message}</p>
                      </div>

                      <span className={check.passed ? 'check-pass' : 'check-fail'}>
                        {check.passed ? 'PASS' : 'REVIEW'}
                      </span>
                    </div>
                  ))}

                  <div className="agent-warnings">
                    <strong>
                      <AlertTriangle size={17} /> Validation warnings
                    </strong>

                    {agentResult.validation_report.warnings.map((warning, index) => (
                      <p key={index}>{warning}</p>
                    ))}
                  </div>
                </div>

                <section className="section-heading">
                  <div>
                    <span className="eyebrow">OPERATIONS MANAGER</span>
                    <h3>Consolidated report</h3>
                  </div>
                </section>

                <div className="panel operations-report">
                  <div className="operations-report-title">
                    <div className="agent-icon">
                      <Bot size={22} />
                    </div>

                    <div>
                      <strong>{agentResult.orchestrator}</strong>
                      <small>
                        Coordinated specialist-agent execution
                      </small>
                    </div>
                  </div>

                  <p>
                    The Operations Manager coordinated the four specialist
                    agents and consolidated their results into one report.
                  </p>

                  <div className="agent-detail-row">
                    <span>Workflow status</span>
                    <strong>{agentResult.workflow_status}</strong>
                  </div>

                  <div className="agent-detail-row">
                    <span>Final validation status</span>
                    <strong>
                      {agentResult.final_status.replace('_', ' ')}
                    </strong>
                  </div>

                  <div className="agent-detail-row">
                    <span>Agents executed</span>
                    <strong>{agentResult.agents_executed.length}</strong>
                  </div>

                  <div className="agent-executed-list">
                    {agentResult.agents_executed.map((name) => (
                      <span key={name}>
                        <CheckCircle2 size={14} /> {name}
                      </span>
                    ))}
                  </div>

                  <div className="warning-box">
                    {agentResult.disclaimer}
                  </div>
                </div>
              </>
            )}
            
          </>
        ) : activeView === 'fuel' ? (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">AEROFUEL AI / FUEL MODELLING</span>
                <h1>Fuel Analysis</h1>
              </div>
            </header>

            <section className="section-heading">
              <div>
                <span className="eyebrow">FUEL PERFORMANCE</span>
                <h3>Fuel consumption report</h3>
              </div>
            </section>

            {result ? (
              <div className="agent-result-grid">
                <div className="panel agent-result-card">
                  <strong>OpenAP fuel estimate</strong>
                  <div className="agent-big-number">
                    {formatNumber(result.openap.fuel_kg)} <small>kg</small>
                  </div>
                  <p>Estimated cruise fuel consumption</p>
                </div>

                <div className="panel agent-result-card">
                  <strong>JetFuelBurn estimate</strong>
                  <div className="agent-big-number">
                    {formatNumber(result.jetfuelburn?.fuel_kg)} <small>kg</small>
                  </div>
                  <p>Second model comparison</p>
                </div>

                <div className="panel agent-result-card">
                  <strong>Estimated fuel cost</strong>
                  <div className="agent-big-number">
                    {formatNumber(result.estimated_fuel_cost)}
                  </div>
                  <p>Based on the configured fuel price</p>
                </div>

                <div className="panel agent-result-card">
                  <strong>Estimated cruise duration</strong>
                  <div className="agent-big-number">
                    {formatNumber(result.cruise_duration_minutes)} <small>min</small>
                  </div>
                  <p>Calculated cruise duration</p>
                </div>
              </div>
            ) : (
              <div className="panel empty-state">
                <div className="empty-icon"><Fuel size={24} /></div>
                <strong>No fuel analysis available yet</strong>
                <p>Run a fuel calculation from Flight Intelligence first.</p>
                <button className="primary-button" onClick={() => setActiveView('flight')}>
                  Go to Flight Intelligence <ArrowUpRight size={17} />
                </button>
              </div>
            )}

            {result && (
              <div className="panel" style={{ marginTop: 20 }}>
                <h3>Model methodology</h3>
                <p>{result.methodology_warning}</p>
              </div>
            )}
          </>
        ) : activeView === 'optimisation' ? (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">AEROFUEL AI / PERFORMANCE</span>
                <h1>Optimisation Lab</h1>
              </div>
            </header>

            <section className="section-heading">
              <div>
                <span className="eyebrow">CRUISE SPEED OPTIMISATION</span>
                <h3>Fuel-saving analysis</h3>
              </div>
            </section>

            {agentResult ? (
              <>
                <div className="agent-result-grid">
                  <div className="panel agent-result-card">
                    <strong>Baseline cruise speed</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.optimisation_analysis.analysis.baseline_tas_kt)}
                      <small> kt</small>
                    </div>
                    <p>Original scenario speed</p>
                  </div>

                  <div className="panel agent-result-card">
                    <strong>Selected cruise speed</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.optimisation_analysis.analysis.selected_tas_kt)}
                      <small> kt</small>
                    </div>
                    <p>Speed selected by the optimisation model</p>
                  </div>

                  <div className="panel agent-result-card">
                    <strong>Estimated fuel saving</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.optimisation_analysis.analysis.estimated_saving_kg)}
                      <small> kg</small>
                    </div>
                    <p>Estimated difference from baseline</p>
                  </div>

                  <div className="panel agent-result-card">
                    <strong>Saving percentage</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.optimisation_analysis.analysis.estimated_saving_percent)}
                      <small>%</small>
                    </div>
                    <p>Estimated fuel reduction</p>
                  </div>
                </div>

                <div className="panel" style={{ marginTop: 20 }}>
                  <h3>Optimisation details</h3>
                  <div className="agent-detail-row">
                    <span>Baseline fuel</span>
                    <strong>{formatNumber(agentResult.optimisation_analysis.analysis.baseline_fuel_kg)} kg</strong>
                  </div>
                  <div className="agent-detail-row">
                    <span>Optimised cruise fuel</span>
                    <strong>{formatNumber(agentResult.optimisation_analysis.analysis.estimated_cruise_fuel_kg)} kg</strong>
                  </div>
                  <div className="agent-note">
                    {agentResult.optimisation_analysis.analysis.method}
                  </div>
                  <div className="warning-box">
                    {agentResult.optimisation_analysis.analysis.limitation}
                  </div>
                </div>
              </>
            ) : (
              <div className="panel empty-state">
                <div className="empty-icon"><Gauge size={24} /></div>
                <strong>No optimisation results available yet</strong>
                <p>Run the agent workflow to calculate an optimised cruise speed.</p>
                <button className="primary-button" onClick={() => setActiveView('agents')}>
                  Go to Agent Centre <ArrowUpRight size={17} />
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">AEROFUEL AI / ENVIRONMENT</span>
                <h1>Sustainability</h1>
              </div>
            </header>

            <section className="section-heading">
              <div>
                <span className="eyebrow">EMISSIONS MONITORING</span>
                <h3>Estimated CO₂ emissions</h3>
              </div>
            </section>

            {agentResult ? (
              <>
                <div className="agent-result-grid">
                  <div className="panel agent-result-card">
                    <strong>OpenAP CO₂ estimate</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.emissions_analysis.openap_co2_kg)}
                      <small> kg</small>
                    </div>
                    <p>Estimated combustion CO₂</p>
                  </div>

                  <div className="panel agent-result-card">
                    <strong>JetFuelBurn CO₂ estimate</strong>
                    <div className="agent-big-number">
                      {formatNumber(agentResult.emissions_analysis.jetfuelburn_co2_kg)}
                      <small> kg</small>
                    </div>
                    <p>Second model emissions estimate</p>
                  </div>
                </div>

                <div className="panel" style={{ marginTop: 20 }}>
                  <h3>Emissions methodology</h3>
                  <p>{agentResult.emissions_analysis.methodology}</p>
                  <div className="warning-box">
                    {agentResult.disclaimer}
                  </div>
                </div>
              </>
            ) : (
              <div className="panel empty-state">
                <div className="empty-icon"><Leaf size={24} /></div>
                <strong>No emissions results available yet</strong>
                <p>Run the agent workflow to calculate estimated flight emissions.</p>
                <button className="primary-button" onClick={() => setActiveView('agents')}>
                  Go to Agent Centre <ArrowUpRight size={17} />
                </button>
              </div>
            )}
          </>
        )}
        <footer>
          AEROFUEL AI
          <span>
            RESEARCH PROTOTYPE · NOT FOR OPERATIONAL FLIGHT DISPATCH
          </span>
        </footer>
      </main>
    </div>
  )
}
