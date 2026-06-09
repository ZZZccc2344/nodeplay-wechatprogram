import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC92Engine() { return createScenarioEngine(SCENARIOS['LC-92']) }
export { createLC92Engine }
