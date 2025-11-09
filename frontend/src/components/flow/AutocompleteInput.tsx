import { useState, useRef, useEffect } from 'react';

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  className?: string;
}

/**
 * Componente de input com autocomplete que permite digitar livremente ou selecionar de uma lista.
 * 
 * @param value - Valor atual do input
 * @param onChange - Callback chamado quando o valor muda
 * @param options - Lista de opções disponíveis
 * @param placeholder - Placeholder do input
 * @param className - Classes CSS adicionais
 */
export function AutocompleteInput({
  value,
  onChange,
  options,
  placeholder = 'Digite ou selecione...',
  className = '',
}: AutocompleteInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [displayText, setDisplayText] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const option = options.find((opt) => opt.value === value);
    setDisplayText(option ? option.label : value);
  }, [value, options]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const filteredOptions = options.filter((option) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      option.label.toLowerCase().includes(term) ||
      option.value.toLowerCase().includes(term)
    );
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setDisplayText(newText);
    setSearchTerm(newText);
    setIsOpen(true);
    onChange(newText);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
    setSearchTerm(displayText);
  };

  const handleSelectOption = (option: { value: string; label: string }) => {
    setDisplayText(option.label);
    onChange(option.value);
    setIsOpen(false);
    setSearchTerm('');
    inputRef.current?.blur();
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={displayText}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        placeholder={placeholder}
        className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${className}`}
      />
      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
          {filteredOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSelectOption(option)}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-purple-50 transition-colors ${
                value === option.value ? 'bg-purple-100 text-purple-900' : 'text-gray-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
