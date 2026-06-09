import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC206Engine() { return createScenarioEngine(SCENARIOS['LC-206']) }
export { createLC206Engine }
