import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC23Engine() { return createScenarioEngine(SCENARIOS['LC-23']) }
export { createLC23Engine }
