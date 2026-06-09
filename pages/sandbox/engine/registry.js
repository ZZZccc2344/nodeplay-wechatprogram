// pages/sandbox/engine/registry.js
// sandbox 白名单注册表：路由只能选择这里登记过的题目。
import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'

const PROBLEM_IDS = Object.keys(SCENARIOS)

function getSandboxMeta(id) {
  const def = SCENARIOS[id]
  if (!def) return null
  return {
    id: def.id,
    title: def.title,
    difficulty: def.difficulty,
    summary: def.summary || '',
    kind: def.kind || 'linked-list',
    totalSteps: def.steps.length - 1,
    hasStack: !!def.hasStack,
    hasHeap: !!def.hasHeap
  }
}

function createSandboxEngine(id) {
  const def = SCENARIOS[id]
  return def ? createScenarioEngine(def) : null
}

export { PROBLEM_IDS, getSandboxMeta, createSandboxEngine }
