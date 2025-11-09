import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Retorna o label legível para o tipo de ação do botão.
 */
const getActionLabel = (action: string): string => {
  const labels: Record<string, string> = {
    transfer_department: 'Transferir para departamento',
    transfer_agent: 'Transferir para atendente',
    submenu: 'Submenu',
    quick_reply: 'Resposta rápida',
    repeat_menu: 'Repetir menu',
    back: 'Voltar',
    end_conversation: 'Encerrar atendimento',
  };
  return labels[action] || action;
};

/**
 * Nó customizado para ações.
 */
export function ActionNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group ${
        selected ? 'border-purple-600 ring-2 ring-purple-200' : 'border-purple-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
          <svg
            className="w-5 h-5 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Ação'}
          </div>
          
          {data.text && (
            <div className="text-xs text-gray-600 mb-2 line-clamp-2 leading-relaxed">
              {data.text}
            </div>
          )}

          {data.buttons && data.buttons.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {data.buttons.slice(0, 4).map((button) => (
                <div
                  key={button.id}
                  className="px-2.5 py-1.5 bg-purple-50 border border-purple-200 rounded text-xs"
                >
                  <div className="font-medium text-purple-900 truncate">
                    {button.name}
                  </div>
                  {button.text && (
                    <div className="text-purple-700 text-[10px] mt-0.5 line-clamp-1">
                      {button.text}
                    </div>
                  )}
                  <div className="text-purple-600 text-[10px] mt-0.5 truncate">
                    {getActionLabel(button.action)}
                    {button.action === 'transfer_department' && button.departmentId && (
                      <span className="ml-1">• {button.departmentId}</span>
                    )}
                    {button.action === 'transfer_agent' && button.agentId && (
                      <span className="ml-1">• {button.agentId}</span>
                    )}
                  </div>
                </div>
              ))}
              {data.buttons.length > 4 && (
                <div className="text-xs text-gray-500 text-center py-1">
                  +{data.buttons.length - 4} mais botão{data.buttons.length - 4 > 1 ? 'ões' : ''}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Handle de saída (source) - sempre à direita */}
      <CustomHandle type="source" position={Position.Right} />
    </div>
  );
}

