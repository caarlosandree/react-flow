import { Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { NodeData } from '@/types/flow';
import { CustomHandle } from '../CustomHandle';
import { useRef, useEffect, useState } from 'react';

/**
 * Retorna o label legível para o tipo de script pré-pronto.
 */
const getPresetScriptLabel = (presetType: string): string => {
  const labels: Record<string, string> = {
    custom: 'Personalizado',
    validate_email: 'Validar E-mail',
    validate_cpf: 'Validar CPF',
    format_phone: 'Formatar Telefone',
    calculate_age: 'Calcular Idade',
    parse_json: 'Parsear JSON',
  };
  return labels[presetType] || presetType;
};

/**
 * Nó customizado para scripts JavaScript.
 */
export function ScriptNode(props: NodeProps<NodeData>) {
  const { data, selected } = props;
  const hasCustomCode = data.presetScript === 'custom' || !data.presetScript;
  const scriptType = data.presetScript || 'custom';
  
  const successButtonRef = useRef<HTMLDivElement>(null);
  const failureButtonRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const [handlePositions, setHandlePositions] = useState<{ success: string; failure: string }>({
    success: '55%',
    failure: '78%',
  });

  useEffect(() => {
    const updateHandlePositions = () => {
      if (!nodeRef.current || !successButtonRef.current || !failureButtonRef.current) return;

      const nodeRect = nodeRef.current.getBoundingClientRect();
      const successRect = successButtonRef.current.getBoundingClientRect();
      const failureRect = failureButtonRef.current.getBoundingClientRect();

      const successTop = successRect.top - nodeRect.top + successRect.height / 2;
      const failureTop = failureRect.top - nodeRect.top + failureRect.height / 2;
      const nodeHeight = nodeRect.height;

      setHandlePositions({
        success: `${(successTop / nodeHeight) * 100}%`,
        failure: `${(failureTop / nodeHeight) * 100}%`,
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
  }, [data.scriptCode, data.scriptName, data.label]);

  return (
    <div
      ref={nodeRef}
      className={`px-4 py-3 pr-0 shadow-lg rounded-lg bg-white border-2 min-w-[200px] max-w-[280px] transition-all group relative ${
        selected ? 'border-blue-600 ring-2 ring-blue-200' : 'border-blue-500'
      }`}
    >
      {/* Handle de entrada (target) - sempre à esquerda */}
      <CustomHandle type="target" position={Position.Left} />

      <div className="flex items-start space-x-2">
        <div className="mt-1 flex-shrink-0">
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
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0 pr-4">
          <div className="font-semibold text-sm text-gray-900 mb-1.5">
            {data.label || 'Script'}
          </div>

          <div className="text-xs text-gray-600 mb-2">
            {hasCustomCode ? (
              <>
                {data.scriptName ? (
                  <span className="text-blue-700 font-medium">{data.scriptName}</span>
                ) : (
                  <span className="text-blue-700 font-medium">Código personalizado</span>
                )}
              </>
            ) : (
              <span className="text-blue-700 font-medium">{getPresetScriptLabel(scriptType)}</span>
            )}
          </div>

          {hasCustomCode && data.scriptCode && (
            <div className="text-xs text-gray-500 mb-2 line-clamp-2 font-mono bg-gray-50 p-1 rounded">
              {data.scriptCode.substring(0, 50)}
              {data.scriptCode.length > 50 ? '...' : ''}
            </div>
          )}

          <div className="flex flex-col space-y-2 mt-2">
            {/* Botão Sucesso encostado na parede direita */}
            <div ref={successButtonRef} className="relative -mr-4">
              <div className="px-2 py-1.5 bg-green-50 border border-green-200 rounded-l text-xs border-r-0">
                <div className="font-medium text-green-900">Sucesso</div>
              </div>
            </div>
            {/* Botão Falha encostado na parede direita */}
            <div ref={failureButtonRef} className="relative -mr-4">
              <div className="px-2 py-1.5 bg-red-50 border border-red-200 rounded-l text-xs border-r-0">
                <div className="font-medium text-red-900">Falha</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Handles posicionados dentro dos botões */}
      <CustomHandle
        type="source"
        position={Position.Right}
        id="success"
        style={{
          top: handlePositions.success,
          right: 0,
        }}
      />
      <CustomHandle
        type="source"
        position={Position.Right}
        id="failure"
        style={{
          top: handlePositions.failure,
          right: 0,
        }}
      />
    </div>
  );
}

