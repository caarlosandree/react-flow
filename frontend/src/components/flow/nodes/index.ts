import type { NodeTypes } from '@xyflow/react';
import { MessageNode } from './MessageNode';
import { OpenMessageNode } from './OpenMessageNode';
import { ConditionNode } from './ConditionNode';
import { ActionNode } from './ActionNode';
import { EndNode } from './EndNode';
import { YesNoNode } from './YesNoNode';
import { ExecuteActionNode } from './ExecuteActionNode';
import { HttpRequestNode } from './HttpRequestNode';
import { ScriptNode } from './ScriptNode';
import { StartNode } from './StartNode';

/**
 * Tipos de nós disponíveis.
 */
export const nodeTypes: NodeTypes = {
  start: StartNode,
  message: MessageNode,
  open_message: OpenMessageNode,
  condition: ConditionNode,
  action: ActionNode,
  end: EndNode,
  yes_no: YesNoNode,
  execute_action: ExecuteActionNode,
  http_request: HttpRequestNode,
  script: ScriptNode,
};

