import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC19Engine() { return createScenarioEngine(SCENARIOS['LC-19']) }
export { createLC19Engine }
