import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Nó customizado para início do fluxo.
 * 
 * Este nó marca o ponto de entrada do fluxo e não possui handle de entrada,
 * apenas um handle de saída para conectar aos próximos blocos.
 */
export function StartNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[180px] transition-all group ${
        selected ? 'border-green-600 ring-2 ring-green-200' : 'border-green-500'
      }`}
    >
      <div className="flex items-start space-x-2">
        <div className="mt-1">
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
              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900">
            {data.label || 'Início'}
          </div>
        </div>
      </div>

      {/* Handle de saída (source) - sempre à direita - StartNode só tem saída */}
      <CustomHandle type="source" position={Position.Right} />
    </div>
  );
}

