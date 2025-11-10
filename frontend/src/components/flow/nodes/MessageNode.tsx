import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Nó customizado para perguntas abertas.
 */
export function MessageNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[180px] transition-all group ${
        selected ? 'border-blue-600 ring-2 ring-blue-200' : 'border-blue-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1">
          <svg
            className="w-5 h-5 text-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900 mb-1">
            {data.label || 'Pergunta aberta'}
          </div>
          {data.content && (
            <div 
              className="text-xs text-gray-600 line-clamp-2"
              dangerouslySetInnerHTML={{ __html: data.content }}
            />
          )}
          {data.outputVariable && (
            <div className="text-xs text-blue-600 mt-1">→ {data.outputVariable}</div>
          )}
        </div>
      </div>

      {/* Handle de saída (source) - sempre à direita */}
      <CustomHandle type="source" position={Position.Right} />
    </div>
  );
}
