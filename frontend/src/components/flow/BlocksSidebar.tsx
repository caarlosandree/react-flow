import { useState, useRef, useEffect } from 'react';
import type { BlockType } from '@/types/flow';
import { availableBlocks } from './constants';

interface BlocksSidebarProps {
  onAddNode: (type: string, label: string) => void;
}

/**
 * Componente de Sidebar com blocos disponíveis.
 */
export function BlocksSidebar({ onAddNode }: BlocksSidebarProps) {
  const [draggedBlock, setDraggedBlock] = useState<BlockType | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<'interaction' | 'choice' | 'condition' | 'script'>>(
    new Set(['interaction', 'choice', 'condition', 'script'])
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  /**
   * Foca no input quando a busca é aberta.
   */
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  /**
   * Filtra os blocos baseado no termo de busca.
   */
  const filteredBlocks = availableBlocks.filter((block) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      block.label.toLowerCase().includes(term) ||
      block.description.toLowerCase().includes(term) ||
      block.type.toLowerCase().includes(term) ||
      block.category.toLowerCase().includes(term)
    );
  });

  /**
   * Agrupa os blocos por categoria.
   */
  const blocksByCategory = filteredBlocks.reduce(
    (acc, block) => {
      if (!acc[block.category]) {
        acc[block.category] = [];
      }
      acc[block.category].push(block);
      return acc;
    },
    {} as Record<'interaction' | 'choice' | 'condition' | 'script', BlockType[]>
  );

  /**
   * Nomes das categorias.
   */
  const categoryLabels: Record<'interaction' | 'choice' | 'condition' | 'script', string> = {
    interaction: 'Interação',
    choice: 'Escolhas',
    condition: 'Condicionais',
    script: 'Script',
  };

  /**
   * Ícones das categorias.
   */
  const categoryIcons: Record<'interaction' | 'choice' | 'condition' | 'script', React.ReactNode> = {
    interaction: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    choice: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
    condition: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    script: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  };

  const handleDragStart = (event: React.DragEvent, block: BlockType) => {
    setDraggedBlock(block);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/reactflow', block.type);
  };

  const handleDragEnd = () => {
    setDraggedBlock(null);
  };

  const handleSearchToggle = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setSearchTerm('');
    }
  };

  const toggleCategory = (category: 'interaction' | 'choice' | 'condition' | 'script') => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const getColorClasses = (color: string) => {
    const colorMap: Record<string, { border: string; bg: string; text: string; hover: string }> = {
      blue: {
        border: 'border-blue-500',
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        hover: 'hover:bg-blue-100',
      },
      green: {
        border: 'border-green-500',
        bg: 'bg-green-50',
        text: 'text-green-700',
        hover: 'hover:bg-green-100',
      },
      yellow: {
        border: 'border-yellow-500',
        bg: 'bg-yellow-50',
        text: 'text-yellow-700',
        hover: 'hover:bg-yellow-100',
      },
      purple: {
        border: 'border-purple-500',
        bg: 'bg-purple-50',
        text: 'text-purple-700',
        hover: 'hover:bg-purple-100',
      },
      red: {
        border: 'border-red-500',
        bg: 'bg-red-50',
        text: 'text-red-700',
        hover: 'hover:bg-red-100',
      },
      indigo: {
        border: 'border-indigo-500',
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        hover: 'hover:bg-indigo-100',
      },
      orange: {
        border: 'border-orange-500',
        bg: 'bg-orange-50',
        text: 'text-orange-700',
        hover: 'hover:bg-orange-100',
      },
    };
    return colorMap[color] || colorMap.blue;
  };

  const categories: ('interaction' | 'choice' | 'condition' | 'script')[] = ['interaction', 'choice', 'condition', 'script'];

  return (
    <div className="w-64 bg-white border-r border-gray-200 shadow-sm overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">Blocos</h2>
          <button
            onClick={handleSearchToggle}
            className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Buscar blocos"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isSearchOpen ? 'max-h-12 opacity-100 mt-2' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar blocos..."
              className="w-full px-3 py-2 pl-9 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <svg
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Limpar busca"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
        {!isSearchOpen && (
          <p className="text-xs text-gray-500 mt-1">
            Arraste ou clique para adicionar
          </p>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredBlocks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <svg
              className="w-12 h-12 mx-auto mb-2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <p className="text-sm">Nenhum bloco encontrado</p>
            <p className="text-xs mt-1">Tente buscar por outro termo</p>
          </div>
        ) : (
          categories.map((category) => {
            const categoryBlocks = blocksByCategory[category] || [];
            // Se há busca ativa e a categoria não tem blocos, não mostrar
            if (categoryBlocks.length === 0 && searchTerm) return null;
            // Se não há busca e a categoria não tem blocos, não mostrar
            if (categoryBlocks.length === 0 && !searchTerm) return null;

            const isExpanded = expandedCategories.has(category);

            return (
              <div key={category} className="space-y-2">
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between px-2 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    <div className="text-gray-500">{categoryIcons[category]}</div>
                    <span>{categoryLabels[category]}</span>
                    <span className="text-xs font-normal text-gray-400">
                      ({categoryBlocks.length})
                    </span>
                  </div>
                  <svg
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-200 ease-in-out ${
                    isExpanded ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="space-y-2 pl-2">
                    {categoryBlocks.map((block) => {
                      const colors = getColorClasses(block.color);
                      return (
                        <div
                          key={block.type}
                          draggable
                          onDragStart={(e) => handleDragStart(e, block)}
                          onDragEnd={handleDragEnd}
                          onDoubleClick={() => onAddNode(block.type, block.label)}
                          className={`
                            p-3 rounded-lg border-2 cursor-move transition-all
                            ${colors.border} ${colors.bg} ${colors.hover}
                            ${draggedBlock?.type === block.type ? 'opacity-50 scale-95' : ''}
                            hover:shadow-md active:scale-95
                          `}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`${colors.text} flex-shrink-0 mt-0.5`}>
                              {block.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className={`font-medium text-sm ${colors.text}`}>
                                {block.label}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5">
                                {block.description}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

