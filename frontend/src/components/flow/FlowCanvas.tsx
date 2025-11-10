import { useCallback, useEffect, useState } from 'react';
import { ReactFlow, Background, Controls, MiniMap, useReactFlow, type NodeChange } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Node, Edge } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { nodeTypes } from './nodes';
import { snapToGrid, GRID_SIZE } from '@/utils/flow/grid';

interface FlowCanvasProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  highlightedNodeId: string | null;
  highlightedNodeIds?: string[];
  selectedEdge: Edge | null;
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (params: any) => void;
  onNodeClick: (event: React.MouseEvent, node: Node<NodeData>) => void;
  onEdgeClick: (event: React.MouseEvent, edge: Edge) => void;
  onPaneClick: () => void;
  onDrop: (event: React.DragEvent, position: { x: number; y: number }) => void;
}

/**
 * Componente interno para usar useReactFlow dentro do ReactFlow.
 */
function FlowDropHandlerInternal({
  onDrop,
}: {
  onDrop: (event: React.DragEvent, position: { x: number; y: number }) => void;
}) {
  const { screenToFlowPosition } = useReactFlow();
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleDragStart = () => {
      setIsDragging(true);
    };

    const handleDragEnd = () => {
      setIsDragging(false);
    };

    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('dragend', handleDragEnd);

    return () => {
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('dragend', handleDragEnd);
    };
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDropHandler = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      onDrop(event, position);
    },
    [onDrop, screenToFlowPosition]
  );

  return (
    <div
      className="absolute inset-0"
      style={{
        pointerEvents: isDragging ? 'auto' : 'none',
        zIndex: isDragging ? 10 : 1,
      }}
      onDragOver={onDragOver}
      onDrop={onDropHandler}
    />
  );
}

/**
 * Componente de Canvas do Flow com suporte a drag and drop.
 */
export function FlowCanvas({
  nodes,
  edges,
  highlightedNodeId,
  highlightedNodeIds = [],
  selectedEdge,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onEdgeClick,
  onPaneClick,
  onDrop,
}: FlowCanvasProps) {
  const allHighlightedIds = highlightedNodeId
    ? [highlightedNodeId, ...highlightedNodeIds.filter((id) => id !== highlightedNodeId)]
    : highlightedNodeIds;

  /**
   * Intercepta mudanças nos nós para aplicar snap-to-grid quando são movidos.
   * Aplica snap na posição final quando o nó é movido ou arrastado.
   */
  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const updatedChanges = changes.map((change) => {
        // Aplica snap-to-grid quando a posição é atualizada
        if (change.type === 'position' && change.position) {
          return {
            ...change,
            position: snapToGrid(change.position),
          };
        }
        return change;
      });
      onNodesChange(updatedChanges);
    },
    [onNodesChange]
  );

  return (
    <div className="flex-1 relative">
      <ReactFlow
        nodes={nodes.map((node) => ({
          ...node,
          selected: node.id === highlightedNodeId || allHighlightedIds.includes(node.id),
          style: {
            ...node.style,
            border:
              node.id === highlightedNodeId
                ? '3px solid #10b981'
                : allHighlightedIds.includes(node.id)
                  ? '2px solid #3b82f6'
                  : undefined,
            boxShadow:
              node.id === highlightedNodeId
                ? '0 0 20px rgba(16, 185, 129, 0.5)'
                : allHighlightedIds.includes(node.id)
                  ? '0 0 10px rgba(59, 130, 246, 0.3)'
                  : undefined,
          },
        }))}
        edges={edges.map((edge) => ({
          ...edge,
          selected: edge.id === selectedEdge?.id,
          type: edge.type || 'smoothstep',
        }))}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-100"
        edgesUpdatable={true}
        edgesFocusable={true}
        deleteKeyCode="Delete"
      >
        <Background gap={GRID_SIZE} size={1} />
        <Controls />
        <MiniMap />
        <FlowDropHandlerInternal onDrop={onDrop} />
      </ReactFlow>
    </div>
  );
}

