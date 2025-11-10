import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';
import { useRef, useEffect, useState } from 'react';

/**
 * Retorna os labels das opções sim/não.
 */
const getYesNoLabels = (optionType: string): { positive: string; negative: string } => {
  const options: Record<string, { positive: string; negative: string }> = {
    sim_nao: { positive: 'Sim', negative: 'Não' },
    confirmar_cancelar: { positive: 'Confirmar', negative: 'Cancelar' },
    aceitar_recusar: { positive: 'Aceitar', negative: 'Recusar' },
    ok_cancelar: { positive: 'OK', negative: 'Cancelar' },
  };
  return options[optionType] || { positive: 'Sim', negative: 'Não' };
};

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
 * Nó customizado para perguntas Sim/Não.
 */
// @ts-expect-error - NodeProps espera Node<NodeData> mas NodeData já estende Record<string, unknown>
export function YesNoNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;
  const nodeData = data as NodeData;
  const labels = nodeData.yesNoOption ? getYesNoLabels(nodeData.yesNoOption) : { positive: 'Sim', negative: 'Não' };
  
  const positiveButtonRef = useRef<HTMLDivElement>(null);
  const negativeButtonRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const [handlePositions, setHandlePositions] = useState<{ positive: string; negative: string }>({
    positive: '50%',
    negative: '70%',
  });

  useEffect(() => {
    const updateHandlePositions = () => {
      if (!nodeRef.current || !positiveButtonRef.current || !negativeButtonRef.current) return;

      const nodeRect = nodeRef.current.getBoundingClientRect();
      const positiveRect = positiveButtonRef.current.getBoundingClientRect();
      const negativeRect = negativeButtonRef.current.getBoundingClientRect();

      const positiveTop = positiveRect.top - nodeRect.top + positiveRect.height / 2;
      const negativeTop = negativeRect.top - nodeRect.top + negativeRect.height / 2;
      const nodeHeight = nodeRect.height;

      setHandlePositions({
        positive: `${(positiveTop / nodeHeight) * 100}%`,
        negative: `${(negativeTop / nodeHeight) * 100}%`,
      });
    };

    updateHandlePositions();
    
    const resizeObserver = new ResizeObserver(updateHandlePositions);
    if (nodeRef.current) {
      resizeObserver.observe(nodeRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [nodeData.question, nodeData.label]);

  return (
    <div
      ref={nodeRef}
      className={`px-4 py-3 pr-0 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group relative ${
        selected ? 'border-orange-600 ring-2 ring-orange-200' : 'border-orange-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
          <svg
            className="w-5 h-5 text-orange-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0 pr-4">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {nodeData.label || 'Sim ou Não'}
          </div>

          {nodeData.question && (
            <div 
              className="text-xs text-gray-600 mb-2 line-clamp-2 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: nodeData.question }}
            />
          )}

          <div className="flex flex-col space-y-2 mt-2">
            {/* Botão Sim encostado na parede direita */}
            <div ref={positiveButtonRef} className="relative -mr-4">
              <div className="px-2 py-1.5 bg-green-50 border border-green-200 rounded-l text-xs border-r-0">
                <div className="font-medium text-green-900">{labels.positive}</div>
                {nodeData.positiveAction && (
                  <div className="text-green-600 text-[10px] mt-0.5 truncate">
                    {getActionLabel(nodeData.positiveAction.type)}
                  </div>
                )}
              </div>
            </div>
            {/* Botão Não encostado na parede direita */}
            <div ref={negativeButtonRef} className="relative -mr-4">
              <div className="px-2 py-1.5 bg-red-50 border border-red-200 rounded-l text-xs border-r-0">
                <div className="font-medium text-red-900">{labels.negative}</div>
                {nodeData.negativeAction && (
                  <div className="text-red-600 text-[10px] mt-0.5 truncate">
                    {getActionLabel(nodeData.negativeAction.type)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {nodeData.outputVariable && (
            <div className="mt-2 text-xs text-gray-500 truncate">
              Variável: {nodeData.outputVariable}
            </div>
          )}
        </div>
      </div>

      {/* Handles posicionados dentro dos botões */}
      <CustomHandle
        type="source"
        position={Position.Right}
        id="positive"
        style={{
          top: handlePositions.positive,
          right: 0,
        }}
      />
      <CustomHandle
        type="source"
        position={Position.Right}
        id="negative"
        style={{
          top: handlePositions.negative,
          right: 0,
        }}
      />
    </div>
  );
}

