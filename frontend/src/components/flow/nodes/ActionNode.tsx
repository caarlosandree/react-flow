import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';
import { useRef, useEffect, useState } from 'react';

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
  const buttons = data.buttons || [];

  const buttonRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const nodeRef = useRef<HTMLDivElement>(null);
  const [handlePositions, setHandlePositions] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const updateHandlePositions = () => {
      if (!nodeRef.current) return;

      const nodeRect = nodeRef.current.getBoundingClientRect();
      const newPositions = new Map<string, string>();

      // Atualiza posições dos botões
      buttons.forEach((button) => {
        const buttonElement = buttonRefs.current.get(button.id);
        if (buttonElement) {
          const buttonRect = buttonElement.getBoundingClientRect();
          const buttonTop = buttonRect.top - nodeRect.top + buttonRect.height / 2;
          const nodeHeight = nodeRect.height;
          newPositions.set(button.id, `${(buttonTop / nodeHeight) * 100}%`);
        }
      });

      setHandlePositions(newPositions);
    };

    updateHandlePositions();
    
    const resizeObserver = new ResizeObserver(updateHandlePositions);
    if (nodeRef.current) {
      resizeObserver.observe(nodeRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [buttons, data.text, data.label]);

  return (
    <div
      ref={nodeRef}
      className={`px-4 py-3 pr-0 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group relative ${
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
        <div className="flex-1 min-w-0 pr-4">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Ação'}
          </div>
          
          {data.text && (
            <div 
              className="text-xs text-gray-600 mb-2 line-clamp-2 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: data.text }}
            />
          )}

          {buttons.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {buttons.slice(0, 4).map((button) => (
                <div
                  key={button.id}
                  ref={(el) => {
                    if (el) {
                      buttonRefs.current.set(button.id, el);
                    } else {
                      buttonRefs.current.delete(button.id);
                    }
                  }}
                  className="relative -mr-4"
                >
                  <div className="px-2.5 py-1.5 bg-purple-50 border border-purple-200 rounded-l text-xs border-r-0">
                    <div className="font-medium text-purple-900 truncate">
                      {button.name}
                    </div>
                    {button.text && (
                      <div 
                        className="text-purple-700 text-[10px] mt-0.5 line-clamp-1"
                        dangerouslySetInnerHTML={{ __html: button.text }}
                      />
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
                </div>
              ))}
              {buttons.length > 4 && (
                <div className="text-xs text-gray-500 text-center py-1">
                  +{buttons.length - 4} mais botão{buttons.length - 4 > 1 ? 'ões' : ''}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Handles de saída (source) - um para cada botão */}
      {buttons.slice(0, 4).map((button) => {
        const position = handlePositions.get(button.id);
        if (!position) return null;
        
        return (
          <CustomHandle
            key={button.id}
            type="source"
            position={Position.Right}
            id={`button-${button.id}`}
            style={{
              top: position,
              right: 0,
            }}
          />
        );
      })}
    </div>
  );
}

