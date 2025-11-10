import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';
import { useRef, useEffect, useState } from 'react';

/**
 * Nó customizado para condições.
 */
export function ConditionNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;
  const ifConditions = data.ifConditions || [];
  const hasElse = data.elseCondition !== false;

  const conditionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const elseRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const [handlePositions, setHandlePositions] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const updateHandlePositions = () => {
      if (!nodeRef.current) return;

      const nodeRect = nodeRef.current.getBoundingClientRect();
      const newPositions = new Map<string, string>();

      // Atualiza posições das condições SE
      ifConditions.forEach((condition) => {
        const conditionElement = conditionRefs.current.get(condition.id);
        if (conditionElement) {
          const conditionRect = conditionElement.getBoundingClientRect();
          const conditionTop = conditionRect.top - nodeRect.top + conditionRect.height / 2;
          const nodeHeight = nodeRect.height;
          newPositions.set(condition.id, `${(conditionTop / nodeHeight) * 100}%`);
        }
      });

      // Atualiza posição do SENÃO
      if (hasElse && elseRef.current) {
        const elseRect = elseRef.current.getBoundingClientRect();
        const elseTop = elseRect.top - nodeRect.top + elseRect.height / 2;
        const nodeHeight = nodeRect.height;
        newPositions.set('else', `${(elseTop / nodeHeight) * 100}%`);
      }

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
  }, [ifConditions, hasElse, data.label]);

  return (
    <div
      ref={nodeRef}
      className={`px-4 py-3 pr-0 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group relative ${
        selected ? 'border-yellow-600 ring-2 ring-yellow-200' : 'border-yellow-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
          <svg
            className="w-5 h-5 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0 pr-4">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Condição'}
          </div>

          {ifConditions.length > 0 && (
            <div className="flex flex-col space-y-1.5 mt-2">
              {ifConditions.map((condition, index) => (
                <div
                  key={condition.id}
                  ref={(el) => {
                    if (el) {
                      conditionRefs.current.set(condition.id, el);
                    } else {
                      conditionRefs.current.delete(condition.id);
                    }
                  }}
                  className="relative -mr-4"
                >
                  <div className="px-2 py-1 bg-yellow-50 border border-yellow-200 rounded-l text-xs border-r-0">
                    <div className="font-medium text-yellow-900">
                      SE: {condition.value || '(vazio)'}
                    </div>
                  </div>
                </div>
              ))}
              {hasElse && (
                <div
                  ref={elseRef}
                  className="relative -mr-4"
                >
                  <div className="px-2 py-1 bg-gray-50 border border-gray-200 rounded-l text-xs border-r-0">
                    <div className="font-medium text-gray-900">SENÃO</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {ifConditions.length === 0 && !hasElse && (
            <div className="text-xs text-gray-500 mt-2">Nenhuma condição configurada</div>
          )}
        </div>
      </div>

      {/* Handles de saída (source) - um para cada condição SE e um para SENÃO */}
      {ifConditions.map((condition) => {
        const position = handlePositions.get(condition.id);
        if (!position) return null;
        
        return (
          <CustomHandle
            key={condition.id}
            type="source"
            position={Position.Right}
            id={`if-${condition.id}`}
            style={{
              top: position,
              right: 0,
            }}
          />
        );
      })}
      {hasElse && handlePositions.get('else') && (
        <CustomHandle
          type="source"
          position={Position.Right}
          id="else"
          style={{
            top: handlePositions.get('else')!,
            right: 0,
          }}
        />
      )}
    </div>
  );
}

