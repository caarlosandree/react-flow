import type { Node, Edge } from '@xyflow/react';

/**
 * Tipos de ação que um botão pode realizar.
 */
export type ButtonActionType =
  | 'transfer_department'
  | 'transfer_agent'
  | 'submenu'
  | 'quick_reply'
  | 'repeat_menu'
  | 'back'
  | 'end_conversation';

/**
 * Interface para um botão de ação.
 */
export interface ActionButton {
  id: string;
  name: string;
  action: ButtonActionType;
  text?: string;
  quickReply?: string;
  targetNodeId?: string;
  departmentId?: string;
  agentId?: string;
}

/**
 * Tipos de opções pré-definidas para perguntas sim/não.
 */
export type YesNoOptionType = 'sim_nao' | 'confirmar_cancelar' | 'aceitar_recusar' | 'ok_cancelar';

/**
 * Interface para ações de resposta positiva/negativa.
 */
export interface YesNoAction {
  type: ButtonActionType;
  text?: string;
  quickReply?: string;
  targetNodeId?: string;
  departmentId?: string;
  agentId?: string;
}

/**
 * Tipos de validação disponíveis para perguntas abertas.
 */
export type ValidationType = 'cpf' | 'email' | 'phone' | 'date' | 'gender' | 'text' | 'none';

/**
 * Tipos de métodos HTTP disponíveis.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

/**
 * Interface para um cabeçalho HTTP.
 */
export interface HttpHeader {
  id: string;
  key: string;
  value: string;
}

/**
 * Interface para uma condição SE.
 */
export interface IfCondition {
  id: string;
  value: string;
}

/**
 * Tipos de scripts pré-prontos disponíveis.
 */
export type PresetScriptType = 'custom' | 'validate_email' | 'validate_cpf' | 'format_phone' | 'calculate_age' | 'parse_json';

/**
 * Interface para dados dos nós.
 */
export interface NodeData extends Record<string, unknown> {
  label: string;
  content?: string;
  condition?: string;
  action?: string;
  text?: string;
  buttons?: ActionButton[];
  question?: string;
  yesNoOption?: YesNoOptionType;
  positiveAction?: YesNoAction;
  negativeAction?: YesNoAction;
  outputVariable?: string;
  executeAction?: YesNoAction;
  ifConditions?: IfCondition[];
  elseCondition?: boolean;
  httpMethod?: HttpMethod;
  httpUrl?: string;
  httpHeaders?: HttpHeader[];
  scriptCode?: string;
  scriptName?: string;
  presetScript?: PresetScriptType;
  // Campos para Pergunta Aberta
  useAI?: boolean; // Switch para ativar interação de IA
  validationType?: ValidationType; // Tipo de validação
}

/**
 * Resultado da validação do fluxo.
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Configuração dos blocos disponíveis na sidebar.
 */
export interface BlockType {
  type: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  category: 'interaction' | 'choice' | 'condition' | 'script';
}

/**
 * Interface para mensagens do chat.
 */
export interface ChatMessage {
  id: string;
  type: 'bot' | 'user' | 'system';
  content: string;
  timestamp: Date;
  nodeId?: string;
}

/**
 * Tipos de nós do fluxo.
 */
export type FlowNode = Node<NodeData>;
export type FlowEdge = Edge;

