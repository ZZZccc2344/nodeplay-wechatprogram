import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC160Engine() { return createScenarioEngine(SCENARIOS['LC-160']) }
export { createLC160Engine }
