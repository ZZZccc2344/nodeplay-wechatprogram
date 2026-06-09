import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC21Engine() { return createScenarioEngine(SCENARIOS['LC-21']) }
export { createLC21Engine }
