import type { Node, Edge } from '@xyflow/react';
import type { NodeData } from '@/types/flow';

/**
 * Exporta o fluxo como JSON.
 * 
 * @param nodes - Nós do fluxo
 * @param edges - Arestas do fluxo
 * @returns JSON stringificado
 */
export function exportFlow(nodes: Node<NodeData>[], edges: Edge[]): string {
  const flowData = {
    nodes,
    edges,
    exportedAt: new Date().toISOString(),
    version: '1.0',
  };
  return JSON.stringify(flowData, null, 2);
}

/**
 * Importa um fluxo de um JSON.
 * 
 * @param jsonString - JSON stringificado do fluxo
 * @returns Objeto com nodes e edges ou null se inválido
 */
export function importFlow(jsonString: string): { nodes: Node<NodeData>[]; edges: Edge[] } | null {
  try {
    const flowData = JSON.parse(jsonString);
    if (flowData.nodes && Array.isArray(flowData.nodes) && flowData.edges && Array.isArray(flowData.edges)) {
      return {
        nodes: flowData.nodes,
        edges: flowData.edges,
      };
    }
    return null;
  } catch {
    return null;
  }
}

