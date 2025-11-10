import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';

/**
 * Retorna o label legível para o tipo de ação.
 */
const getActionLabel = (actionType: string): string => {
  const labels: Record<string, string> = {
    transfer_department: 'Transferir para departamento',
    transfer_agent: 'Transferir para atendente',
    submenu: 'Submenu',
    quick_reply: 'Resposta rápida',
    repeat_menu: 'Repetir menu',
    back: 'Voltar',
    end_conversation: 'Encerrar atendimento',
  };
  return labels[actionType] || actionType;
};

/**
 * Nó customizado para executar ações.
 */
export function ExecuteActionNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;

  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group ${
        selected ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-indigo-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Executar Ação'}
          </div>

          {data.text && (
            <div 
              className="text-xs text-gray-600 mb-2 line-clamp-2 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: data.text }}
            />
          )}

          {data.executeAction && (
            <div className="mt-2 px-2.5 py-1.5 bg-indigo-50 border border-indigo-200 rounded text-xs">
              <div className="font-medium text-indigo-900 truncate">
                {getActionLabel(data.executeAction.type)}
              </div>
              {data.executeAction.text && (
                <div 
                  className="text-indigo-700 text-[10px] mt-0.5 line-clamp-1"
                  dangerouslySetInnerHTML={{ __html: data.executeAction.text }}
                />
              )}
              {data.executeAction.quickReply && (
                <div 
                  className="text-indigo-600 text-[10px] mt-0.5 truncate"
                  dangerouslySetInnerHTML={{ __html: data.executeAction.quickReply }}
                />
              )}
              {data.executeAction.departmentId && (
                <div className="text-indigo-600 text-[10px] mt-0.5 truncate">
                  Dept: {data.executeAction.departmentId}
                </div>
              )}
              {data.executeAction.agentId && (
                <div className="text-indigo-600 text-[10px] mt-0.5 truncate">
                  Atendente: {data.executeAction.agentId}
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

