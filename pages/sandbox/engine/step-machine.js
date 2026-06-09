// pages/sandbox/engine/step-machine.js
// 兼容旧导入名；新版 sandbox 使用 ScenarioEngine。
import { ScenarioEngine, cloneValue, freezeValue } from './core.js'

class StepMachine extends ScenarioEngine {
  constructor(steps) {
    const nodes = steps && steps[0] && steps[0].nodes ? steps[0].nodes : []
    super({
      id: 'CUSTOM',
      title: '自定义步骤',
      difficulty: 'Sandbox',
      nodes,
      steps: (steps || []).map((s) => Object.assign({}, s))
    })
  }
}

export { StepMachine, cloneValue as deepClone, freezeValue as deepFreeze }
