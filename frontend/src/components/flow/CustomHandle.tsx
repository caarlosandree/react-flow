import { Handle, Position } from '@xyflow/react';

/**
 * Componente de handle customizado com indicação visual.
 */
interface CustomHandleProps {
  type: 'source' | 'target';
  position: Position;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Handle customizado com indicação visual clara de entrada/saída.
 * 
 * - Verde para entrada (target): indica que conexões entram aqui
 * - Azul para saída (source): indica que conexões saem daqui
 * - Cores bem distintas para fácil diferenciação
 * - Tamanho de 12px para melhor integração visual
 * - Área de clique otimizada para melhor usabilidade
 */
export function CustomHandle({ type, position, id, className = '', style }: CustomHandleProps) {
  const isTarget = type === 'target';
  
  // Cores bem distintas para entrada e saída
  const bgColor = isTarget 
    ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700' // Verde esmeralda para entrada
    : 'bg-blue-500 hover:bg-blue-600 border-blue-700';  // Azul para saída

  return (
    <Handle
      type={type}
      position={position}
      id={id}
      className={`w-3 h-3 border-2 border-white transition-colors cursor-pointer ${bgColor} ${className}`}
      style={{
        ...style,
        zIndex: 10,
        pointerEvents: 'auto',
        minWidth: '12px',
        minHeight: '12px',
        borderWidth: '2px',
      }}
    />
  );
}

