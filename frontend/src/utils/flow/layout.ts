import type { Node, Edge } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { snapToGrid } from './grid';

/**
 * Configurações de layout para organização automática.
 */
const LAYOUT_CONFIG = {
  /** Espaçamento horizontal entre camadas (esquerda para direita) */
  HORIZONTAL_SPACING: 300,
  /** Espaçamento vertical entre nós na mesma camada */
  VERTICAL_SPACING: 150,
  /** Posição inicial X */
  START_X: 100,
  /** Posição inicial Y */
  START_Y: 100,
};

/**
 * Encontra o nó inicial (sem conexões de entrada).
 * Prioriza nós do tipo 'start', caso contrário busca o primeiro nó sem entrada.
 * 
 * @param nodes - Array de nós
 * @param edges - Array de arestas
 * @returns ID do nó inicial ou null se não encontrado
 */
function findStartNode(nodes: Node<NodeData>[], edges: Edge[]): string | null {
  const nodesWithIncoming = new Set(edges.map((edge) => edge.target));
  
  // Prioriza nós do tipo 'start'
  const startNode = nodes.find((node) => node.type === 'start');
  if (startNode) {
    return startNode.id;
  }
  
  // Se não encontrou um nó 'start', busca o primeiro sem entrada
  for (const node of nodes) {
    if (!nodesWithIncoming.has(node.id)) {
      return node.id;
    }
  }
  
  // Se não encontrou um nó sem entrada, retorna o primeiro
  return nodes.length > 0 ? nodes[0].id : null;
}

/**
 * Calcula as camadas (layers) dos nós baseado na distância do nó inicial.
 * 
 * @param nodes - Array de nós
 * @param edges - Array de arestas
 * @param startNodeId - ID do nó inicial
 * @returns Map de nodeId -> layer (camada)
 */
function calculateLayers(
  nodes: Node<NodeData>[],
  edges: Edge[],
  startNodeId: string
): Map<string, number> {
  const layers = new Map<string, number>();
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  
  // Cria um mapa de adjacência (source -> targets[])
  const adjacencyMap = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adjacencyMap.has(edge.source)) {
      adjacencyMap.set(edge.source, []);
    }
    adjacencyMap.get(edge.source)!.push(edge.target);
  }
  
  // BFS para calcular camadas
  const queue: Array<{ id: string; layer: number }> = [{ id: startNodeId, layer: 0 }];
  const visited = new Set<string>();
  
  while (queue.length > 0) {
    const { id, layer } = queue.shift()!;
    
    if (visited.has(id)) continue;
    visited.add(id);
    layers.set(id, layer);
    
    const targets = adjacencyMap.get(id) || [];
    for (const targetId of targets) {
      if (!visited.has(targetId) && nodeMap.has(targetId)) {
        queue.push({ id: targetId, layer: layer + 1 });
      }
    }
  }
  
  // Adiciona nós não conectados na última camada
  for (const node of nodes) {
    if (!layers.has(node.id)) {
      const layerValues = Array.from(layers.values());
      const maxLayer = layerValues.length > 0 ? Math.max(...layerValues) : 0;
      layers.set(node.id, maxLayer + 1);
    }
  }
  
  return layers;
}

/**
 * Organiza os nós em layout horizontal (esquerda para direita) melhorando o espaçamento.
 * Preserva a estrutura atual, apenas melhorando o layout e espaçamento.
 * 
 * @param nodes - Array de nós
 * @param edges - Array de arestas
 * @returns Array de nós com posições atualizadas
 */
export function organizeNodesIntelligently(
  nodes: Node<NodeData>[],
  edges: Edge[]
): Node<NodeData>[] {
  if (nodes.length === 0) return nodes;
  
  const startNodeId = findStartNode(nodes, edges);
  if (!startNodeId) return nodes;
  
  const layers = calculateLayers(nodes, edges, startNodeId);
  
  // Agrupa nós por camada
  const nodesByLayer = new Map<number, Node<NodeData>[]>();
  for (const node of nodes) {
    const layer = layers.get(node.id) || 0;
    if (!nodesByLayer.has(layer)) {
      nodesByLayer.set(layer, []);
    }
    nodesByLayer.get(layer)!.push(node);
  }
  
  // Ordena nós dentro de cada camada pela posição Y atual (preserva ordem relativa)
  for (const [layer, layerNodes] of nodesByLayer.entries()) {
    layerNodes.sort((a, b) => {
      const aY = a.position?.y || 0;
      const bY = b.position?.y || 0;
      return aY - bY;
    });
  }
  
  // Calcula posições - layout horizontal (esquerda para direita)
  const updatedNodes = nodes.map((node) => {
    const layer = layers.get(node.id) || 0;
    const nodesInLayer = nodesByLayer.get(layer) || [];
    const nodeIndex = nodesInLayer.findIndex((n) => n.id === node.id);
    
    // Posição X aumenta da esquerda para direita (baseada na camada)
    const x = LAYOUT_CONFIG.START_X + layer * LAYOUT_CONFIG.HORIZONTAL_SPACING;
    
    // Posição Y centraliza os nós da mesma camada verticalmente
    // Mantém a ordem relativa dentro da camada
    const layerHeight = nodesInLayer.length * LAYOUT_CONFIG.VERTICAL_SPACING;
    const startY = LAYOUT_CONFIG.START_Y - layerHeight / 2 + LAYOUT_CONFIG.VERTICAL_SPACING / 2;
    const y = startY + nodeIndex * LAYOUT_CONFIG.VERTICAL_SPACING;
    
    return {
      ...node,
      position: snapToGrid({ x, y }),
    };
  });
  
  return updatedNodes;
}
