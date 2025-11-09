import type { Node, Edge } from '@xyflow/react';
import type { NodeData } from '@/types/flow';

interface FlowPreviewProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onClose: () => void;
}

/**
 * Componente de Preview do Fluxo.
 */
export function FlowPreview({ nodes, edges, onClose }: FlowPreviewProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Preview do Fluxo</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-auto p-6">
          <div className="space-y-4">
            {nodes.map((node, index) => {
              const incomingEdges = edges.filter((e) => e.target === node.id);
              const outgoingEdges = edges.filter((e) => e.source === node.id);

              return (
                <div
                  key={node.id}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded">
                        #{index + 1}
                      </span>
                      <span className="text-xs font-medium text-gray-500 bg-white px-2 py-1 rounded">
                        {node.type}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {incomingEdges.length} entrada(s) • {outgoingEdges.length} saída(s)
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{node.data.label}</h3>
                  {node.data.content && (
                    <p className="text-sm text-gray-600 mb-2">{node.data.content}</p>
                  )}
                  {node.data.condition && (
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Condição:</strong> {node.data.condition}
                    </p>
                  )}
                  {node.data.action && (
                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Ação:</strong> {node.data.action}
                    </p>
                  )}
                  {outgoingEdges.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="text-xs font-medium text-gray-500 mb-1">Próximos passos:</div>
                      <div className="space-y-1">
                        {outgoingEdges.map((edge) => {
                          const targetNode = nodes.find((n) => n.id === edge.target);
                          return (
                            <div key={edge.id} className="text-xs text-gray-600">
                              → {targetNode?.data.label || edge.target}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

