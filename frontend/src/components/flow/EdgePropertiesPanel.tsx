import type { Edge, Node } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { SearchableSelect } from './SearchableSelect';

interface EdgePropertiesPanelProps {
  edge: Edge;
  nodes: Node<NodeData>[];
  onUpdate: (edgeId: string, updates: {
    source?: string;
    target?: string;
    sourceHandle?: string | null;
    targetHandle?: string | null;
  }) => void;
  onDelete: (edgeId: string) => void;
  onClose: () => void;
}

/**
 * Painel de propriedades da conexão.
 */
export function EdgePropertiesPanel({
  edge,
  nodes,
  onUpdate,
  onDelete,
  onClose,
}: EdgePropertiesPanelProps) {
  const sourceNode = nodes.find((n) => n.id === edge.source);

  return (
    <div className="w-80 bg-white border-l border-gray-200 shadow-lg overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Propriedades da Conexão
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nó de Origem
            </label>
            <SearchableSelect
              value={edge.source}
              onChange={(value) => {
                const sourceNode = nodes.find((n) => n.id === value);
                if (sourceNode) {
                  onUpdate(edge.id, { source: value });
                }
              }}
              options={nodes.map((node) => ({
                id: node.id,
                label: node.data.label,
                type: node.type,
              }))}
              placeholder="Selecione o nó de origem..."
            />
          </div>

          {sourceNode?.type === 'condition' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Saída da Condição
              </label>
              <select
                value={edge.sourceHandle || ''}
                onChange={(e) => {
                  onUpdate(edge.id, {
                    sourceHandle: e.target.value || null,
                  });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Padrão</option>
                <option value="true">Verdadeiro</option>
                <option value="false">Falso</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nó de Destino
            </label>
            <SearchableSelect
              value={edge.target}
              onChange={(value) => {
                const targetNode = nodes.find((n) => n.id === value);
                if (targetNode) {
                  onUpdate(edge.id, { target: value });
                }
              }}
              options={nodes.map((node) => ({
                id: node.id,
                label: node.data.label,
                type: node.type,
              }))}
              placeholder="Selecione o nó de destino..."
              excludeValue={edge.source}
            />
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="text-xs text-gray-500 space-y-1">
              <div>ID: {edge.id}</div>
              <div>
                De: {nodes.find((n) => n.id === edge.source)?.data.label || edge.source}
              </div>
              <div>
                Para: {nodes.find((n) => n.id === edge.target)?.data.label || edge.target}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (confirm('Tem certeza que deseja excluir esta conexão?')) {
                onDelete(edge.id);
              }
            }}
            className="w-full px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
          >
            Excluir Conexão
          </button>
        </div>
      </div>
    </div>
  );
}

