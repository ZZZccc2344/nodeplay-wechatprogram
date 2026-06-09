import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC25Engine() { return createScenarioEngine(SCENARIOS['LC-25']) }
export { createLC25Engine }
