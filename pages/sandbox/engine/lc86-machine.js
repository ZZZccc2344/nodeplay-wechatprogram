import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC86Engine() { return createScenarioEngine(SCENARIOS['LC-86']) }
export { createLC86Engine }
