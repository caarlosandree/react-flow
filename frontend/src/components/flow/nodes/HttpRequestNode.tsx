import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Nó customizado para requisições HTTP.
 */
export function HttpRequestNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group ${
        selected ? 'border-green-600 ring-2 ring-green-200' : 'border-green-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
          <svg
            className="w-5 h-5 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Requisição HTTP'}
          </div>

          {data.httpMethod && (
            <div className="text-xs text-gray-600 mb-1">
              <span className="font-medium text-green-700">{data.httpMethod}</span>
            </div>
          )}

          {data.httpUrl && (
            <div className="text-xs text-gray-600 mb-2 line-clamp-2 break-all">
              {data.httpUrl}
            </div>
          )}

          {data.httpHeaders && data.httpHeaders.length > 0 && (
            <div className="text-xs text-gray-500 mt-1">
              {data.httpHeaders.length} cabeçalho{data.httpHeaders.length > 1 ? 's' : ''}
            </div>
          )}

          {data.outputVariable && (
            <div className="text-xs text-gray-500 mt-1">
              → {data.outputVariable}
            </div>
          )}
        </div>
      </div>

      {/* Handle de saída (source) - sempre à direita */}
      <CustomHandle type="source" position={Position.Right} />
    </div>
  );
}

