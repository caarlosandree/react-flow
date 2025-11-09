import type { Node, Edge } from '@xyflow/react';
import { Position } from '@xyflow/react';
import type { NodeData } from '@/types/flow';

export type LayoutDirection = 'down' | 'up' | 'right' | 'left';

const HORIZONTAL_SPACING = 250;
const VERTICAL_SPACING = 150;

/**
 * Organiza os nós do fluxo em uma direção específica usando layout hierárquico.
 * 
 * @param nodes - Array de nós do fluxo
 * @param edges - Array de arestas (conexões) do fluxo
 * @param direction - Direção do layout ('down', 'up', 'right', 'left')
 * @returns Array de nós com posições atualizadas
 */
export function organizeFlowLayout(
  nodes: Node<NodeData>[],
  edges: Edge[],
  direction: LayoutDirection = 'down'
): Node<NodeData>[] {
  if (nodes.length === 0) return nodes;

  // Cria grafo de adjacência (filhos de cada nó)
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string[]>();

  nodes.forEach((node) => {
    childrenMap.set(node.id, []);
    parentMap.set(node.id, []);
  });

  edges.forEach((edge) => {
    const source = edge.source;
    const target = edge.target;

    if (!childrenMap.has(source)) {
      childrenMap.set(source, []);
    }
    if (!parentMap.has(target)) {
      parentMap.set(target, []);
    }

    childrenMap.get(source)!.push(target);
    parentMap.get(target)!.push(source);
  });

  // Encontra nós raiz (sem pais)
  const rootNodes = nodes.filter((node) => {
    const parents = parentMap.get(node.id) || [];
    return parents.length === 0;
  });

  // Se não houver nós raiz, usa o primeiro nó
  if (rootNodes.length === 0 && nodes.length > 0) {
    rootNodes.push(nodes[0]);
  }

  // Calcula níveis (camadas) de cada nó usando BFS
  const levels = new Map<string, number>();
  const visited = new Set<string>();

  rootNodes.forEach((root) => {
    const queue: Array<{ id: string; level: number }> = [{ id: root.id, level: 0 }];
    visited.add(root.id);
    levels.set(root.id, 0);

    while (queue.length > 0) {
      const { id, level } = queue.shift()!;
      const children = childrenMap.get(id) || [];

      children.forEach((childId) => {
        if (!visited.has(childId)) {
          visited.add(childId);
          const childLevel = level + 1;
          levels.set(childId, childLevel);
          queue.push({ id: childId, level: childLevel });
        } else {
          // Se já foi visitado, usa o maior nível
          const currentLevel = levels.get(childId) || 0;
          if (level + 1 > currentLevel) {
            levels.set(childId, level + 1);
          }
        }
      });
    }
  });

  // Garante que todos os nós tenham um nível atribuído
  nodes.forEach((node) => {
    if (!levels.has(node.id)) {
      // Nós desconectados vão para o nível 0
      levels.set(node.id, 0);
    }
  });

  // Agrupa nós por nível
  const nodesByLevel = new Map<number, Node<NodeData>[]>();
  nodes.forEach((node) => {
    const level = levels.get(node.id) || 0;
    if (!nodesByLevel.has(level)) {
      nodesByLevel.set(level, []);
    }
    nodesByLevel.get(level)!.push(node);
  });

  // Define posições dos handles baseado na direção
  const getHandlePositions = (direction: LayoutDirection) => {
    switch (direction) {
      case 'down':
        return {
          sourcePosition: Position.Bottom,
          targetPosition: Position.Top,
        };
      case 'up':
        return {
          sourcePosition: Position.Top,
          targetPosition: Position.Bottom,
        };
      case 'right':
        return {
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
        };
      case 'left':
        return {
          sourcePosition: Position.Left,
          targetPosition: Position.Right,
        };
    }
  };

  const handlePositions = getHandlePositions(direction);

  // Calcula posições baseado na direção
  const positionedNodes: Node<NodeData>[] = [];

  nodesByLevel.forEach((levelNodes, level) => {
    levelNodes.forEach((node, index) => {
      let x = 0;
      let y = 0;

      switch (direction) {
        case 'down':
          x = (index - (levelNodes.length - 1) / 2) * HORIZONTAL_SPACING;
          y = level * VERTICAL_SPACING;
          break;
        case 'up':
          x = (index - (levelNodes.length - 1) / 2) * HORIZONTAL_SPACING;
          y = -level * VERTICAL_SPACING;
          break;
        case 'right':
          x = level * HORIZONTAL_SPACING;
          y = (index - (levelNodes.length - 1) / 2) * VERTICAL_SPACING;
          break;
        case 'left':
          x = -level * HORIZONTAL_SPACING;
          y = (index - (levelNodes.length - 1) / 2) * VERTICAL_SPACING;
          break;
      }

      positionedNodes.push({
        ...node,
        position: { x, y },
        sourcePosition: handlePositions.sourcePosition,
        targetPosition: handlePositions.targetPosition,
      });
    });
  });

  // Centraliza o layout calculando o centro de massa
  if (positionedNodes.length > 0) {
    const minX = Math.min(...positionedNodes.map((n) => n.position.x));
    const maxX = Math.max(...positionedNodes.map((n) => n.position.x));
    const minY = Math.min(...positionedNodes.map((n) => n.position.y));
    const maxY = Math.max(...positionedNodes.map((n) => n.position.y));

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    // Ajusta todas as posições para centralizar em (0, 0)
    positionedNodes.forEach((node) => {
      node.position.x -= centerX;
      node.position.y -= centerY;
    });
  }

  return positionedNodes;
}

