import type { Node, Edge } from '@xyflow/react';
import type { NodeData, ValidationResult } from '@/types/flow';

/**
 * Valida o fluxo antes de salvar.
 * 
 * @param nodes - Nós do fluxo
 * @param edges - Arestas do fluxo
 * @returns Resultado da validação
 */
export function validateFlow(nodes: Node<NodeData>[], edges: Edge[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validação: deve ter pelo menos um nó
  if (nodes.length === 0) {
    errors.push('O fluxo deve ter pelo menos um nó');
  }

  // Validação: nós devem ter labels
  nodes.forEach((node) => {
    if (!node.data.label || node.data.label.trim() === '') {
      errors.push(`O nó "${node.id}" precisa ter um título`);
    }
  });

  // Validação: mensagens e perguntas abertas devem ter conteúdo
  nodes.forEach((node) => {
    if ((node.type === 'message' || node.type === 'open_message') && !node.data.content) {
      warnings.push(`O nó "${node.data.label}" não tem conteúdo definido`);
    }
  });

  // Validação: condições devem ter condição definida
  nodes.forEach((node) => {
    if (node.type === 'condition' && !node.data.condition) {
      warnings.push(`A condição "${node.data.label}" não tem regra definida`);
    }
  });

  // Validação: ações devem ter ação definida
  nodes.forEach((node) => {
    if (node.type === 'action' && !node.data.action) {
      warnings.push(`A ação "${node.data.label}" não tem ação definida`);
    }
  });

  // Validação: nós de início não devem ter conexões de entrada
  const startNodes = nodes.filter((n) => n.type === 'start');
  startNodes.forEach((startNode) => {
    const hasIncomingEdges = edges.some((edge) => edge.target === startNode.id);
    if (hasIncomingEdges) {
      warnings.push(`O nó de início "${startNode.data.label}" tem conexões de entrada`);
    }
  });

  // Validação: nós de fim não devem ter conexões de saída
  const endNodes = nodes.filter((n) => n.type === 'end');
  endNodes.forEach((endNode) => {
    const hasOutgoingEdges = edges.some((edge) => edge.source === endNode.id);
    if (hasOutgoingEdges) {
      warnings.push(`O nó de fim "${endNode.data.label}" tem conexões de saída`);
    }
  });

  // Validação: verificar se há nós isolados (sem conexões)
  // Nós desconectados em fluxos com múltiplos nós são erros críticos
  // O nó de início pode ser o único nó sem conexões (é válido)
  const connectedNodeIds = new Set<string>();
  edges.forEach((edge) => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });

  nodes.forEach((node) => {
    // Permite que o nó de início seja o único nó sem conexões
    const isStartNode = node.type === 'start';
    const isOnlyNode = nodes.length === 1;
    if (!connectedNodeIds.has(node.id) && nodes.length > 1 && !isStartNode) {
      errors.push(`O nó "${node.data.label}" não está conectado a outros nós`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

