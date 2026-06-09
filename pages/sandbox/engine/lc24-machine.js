import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC24Engine() { return createScenarioEngine(SCENARIOS['LC-24']) }
export { createLC24Engine }
