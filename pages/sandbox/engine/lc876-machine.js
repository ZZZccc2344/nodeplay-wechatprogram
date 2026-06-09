import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC876Engine() { return createScenarioEngine(SCENARIOS['LC-876']) }
export { createLC876Engine }
