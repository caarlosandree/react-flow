import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Nó customizado para mensagens abertas (apenas exibe mensagem, não espera resposta).
 */
export function OpenMessageNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[180px] transition-all group ${
        selected ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-indigo-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1">
          <svg
            className="w-5 h-5 text-indigo-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 8h10M7 12h10m-7 4h7M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900 mb-1">
            {data.label || 'Mensagem aberta'}
          </div>
          {data.content && (
            <div 
              className="text-xs text-gray-600 line-clamp-2"
              dangerouslySetInnerHTML={{ __html: data.content }}
            />
          )}
        </div>
      </div>

      {/* Handle de saída (source) - sempre à direita */}
      <CustomHandle type="source" position={Position.Right} />
    </div>
  );
}

