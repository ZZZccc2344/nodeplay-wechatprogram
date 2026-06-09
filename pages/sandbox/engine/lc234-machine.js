import { createScenarioEngine } from './core.js'
import { SCENARIOS } from './scenarios.js'
function createLC234Engine() { return createScenarioEngine(SCENARIOS['LC-234']) }
export { createLC234Engine }
