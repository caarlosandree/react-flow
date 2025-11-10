/**
 * Tamanho da grade para snap-to-grid.
 * Define o espaçamento entre os pontos da grade em pixels.
 */
export const GRID_SIZE = 20;

/**
 * Arredonda uma posição para o ponto mais próximo da grade.
 * 
 * @param position - Posição { x, y } a ser arredondada
 * @param gridSize - Tamanho da grade (padrão: GRID_SIZE)
 * @returns Posição arredondada para a grade
 * 
 * @example
 * ```typescript
 * snapToGrid({ x: 23, y: 47 }, 20); // { x: 20, y: 40 }
 * ```
 */
export function snapToGrid(
  position: { x: number; y: number },
  gridSize: number = GRID_SIZE
): { x: number; y: number } {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
}

/**
 * Calcula uma posição de handle alinhada ao grid.
 * Para handles verticais (Left/Right), retorna um valor em pixels que é múltiplo do GRID_SIZE.
 * 
 * @param nodeHeight - Altura do nó em pixels
 * @param offsetFromTop - Offset desejado do topo em pixels (será arredondado para o grid mais próximo)
 * @param gridSize - Tamanho da grade (padrão: GRID_SIZE)
 * @returns Posição em pixels alinhada ao grid
 * 
 * @example
 * ```typescript
 * // Para um handle no meio de um nó de 60px de altura
 * getAlignedHandlePosition(60, 30); // Retorna 40 (múltiplo de 20 mais próximo de 30)
 * ```
 */
export function getAlignedHandlePosition(
  nodeHeight: number,
  offsetFromTop: number,
  gridSize: number = GRID_SIZE
): number {
  // Arredonda o offset para o múltiplo mais próximo do grid
  const alignedOffset = Math.round(offsetFromTop / gridSize) * gridSize;
  // Garante que não ultrapasse a altura do nó
  return Math.min(alignedOffset, Math.floor(nodeHeight / gridSize) * gridSize);
}

/**
 * Calcula posições de handles múltiplos alinhados ao grid.
 * Distribui handles uniformemente ao longo da altura do nó, garantindo alinhamento ao grid.
 * 
 * @param nodeHeight - Altura do nó em pixels
 * @param handleCount - Número de handles a posicionar
 * @param gridSize - Tamanho da grade (padrão: GRID_SIZE)
 * @returns Array de posições em pixels alinhadas ao grid
 * 
 * @example
 * ```typescript
 * // Para 3 handles em um nó de 100px
 * getAlignedHandlePositions(100, 3); // [20, 40, 60] ou similar
 * ```
 */
export function getAlignedHandlePositions(
  nodeHeight: number,
  handleCount: number,
  gridSize: number = GRID_SIZE
): number[] {
  if (handleCount === 0) return [];
  if (handleCount === 1) {
    // Para um único handle, coloca no meio alinhado ao grid
    const middle = nodeHeight / 2;
    return [getAlignedHandlePosition(nodeHeight, middle, gridSize)];
  }

  // Calcula espaçamento uniforme
  const spacing = nodeHeight / (handleCount + 1);
  const positions: number[] = [];

  for (let i = 0; i < handleCount; i++) {
    const offset = spacing * (i + 1);
    positions.push(getAlignedHandlePosition(nodeHeight, offset, gridSize));
  }

  return positions;
}

/**
 * Converte uma posição em pixels para uma string de estilo CSS (top ou left).
 * Útil para usar com handles do React Flow.
 * 
 * @param position - Posição em pixels
 * @returns String CSS (ex: "40px")
 */
export function handlePositionToStyle(position: number): string {
  return `${position}px`;
}

/**
 * Calcula uma posição de handle baseada em porcentagem da altura do nó,
 * mas ajustada para o múltiplo mais próximo do grid.
 * 
 * @param percentage - Porcentagem da altura (0-100)
 * @param estimatedNodeHeight - Altura estimada do nó em pixels
 * @param gridSize - Tamanho da grade (padrão: GRID_SIZE)
 * @returns Posição em pixels alinhada ao grid
 * 
 * @example
 * ```typescript
 * // Para um handle a 45% da altura de um nó de ~100px
 * getAlignedPercentagePosition(45, 100); // Retorna 40 ou 60 (múltiplo de 20 mais próximo)
 * ```
 */
export function getAlignedPercentagePosition(
  percentage: number,
  estimatedNodeHeight: number = 100,
  gridSize: number = GRID_SIZE
): number {
  const pixelPosition = (percentage / 100) * estimatedNodeHeight;
  return Math.round(pixelPosition / gridSize) * gridSize;
}

