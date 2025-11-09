import { useState, useEffect } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { autocompletion, CompletionContext } from '@codemirror/autocomplete';

interface ScriptEditorModalProps {
  isOpen: boolean;
  scriptName?: string;
  scriptCode?: string;
  onSave: (name: string, code: string) => void;
  onClose: () => void;
}

/**
 * Sugestões de autocomplete para variáveis do contexto e palavras-chave JavaScript.
 */
const contextCompletions = [
  { label: 'context', type: 'object', info: 'Objeto de contexto do fluxo' },
  { label: 'context.input', type: 'string', info: 'Entrada do usuário' },
  { label: 'context.variables', type: 'object', info: 'Variáveis do fluxo' },
  { label: 'success', type: 'boolean', info: 'Indica sucesso (true) ou falha (false)' },
  { label: 'result', type: 'any', info: 'Resultado do script' },
];

/**
 * Palavras-chave e funções JavaScript comuns.
 */
const javascriptKeywords = [
  // Declarações
  { label: 'let', type: 'keyword', info: 'Declara uma variável com escopo de bloco' },
  { label: 'const', type: 'keyword', info: 'Declara uma constante' },
  { label: 'var', type: 'keyword', info: 'Declara uma variável' },
  { label: 'function', type: 'keyword', info: 'Declara uma função' },
  { label: 'async', type: 'keyword', info: 'Declara uma função assíncrona' },
  { label: 'await', type: 'keyword', info: 'Aguarda uma Promise' },
  { label: 'return', type: 'keyword', info: 'Retorna um valor' },
  
  // Controle de fluxo
  { label: 'if', type: 'keyword', info: 'Executa código condicionalmente' },
  { label: 'else', type: 'keyword', info: 'Executa código quando a condição if é falsa' },
  { label: 'else if', type: 'keyword', info: 'Verifica outra condição' },
  { label: 'switch', type: 'keyword', info: 'Executa código baseado em diferentes casos' },
  { label: 'case', type: 'keyword', info: 'Define um caso no switch' },
  { label: 'default', type: 'keyword', info: 'Caso padrão no switch' },
  { label: 'break', type: 'keyword', info: 'Sai de um loop ou switch' },
  { label: 'continue', type: 'keyword', info: 'Continua para a próxima iteração do loop' },
  
  // Loops
  { label: 'for', type: 'keyword', info: 'Cria um loop' },
  { label: 'while', type: 'keyword', info: 'Cria um loop enquanto a condição for verdadeira' },
  { label: 'do', type: 'keyword', info: 'Cria um loop do-while' },
  { label: 'for...of', type: 'keyword', info: 'Itera sobre valores iteráveis' },
  { label: 'for...in', type: 'keyword', info: 'Itera sobre propriedades de um objeto' },
  
  // Try/Catch
  { label: 'try', type: 'keyword', info: 'Define um bloco de código para testar erros' },
  { label: 'catch', type: 'keyword', info: 'Define um bloco de código para tratar erros' },
  { label: 'finally', type: 'keyword', info: 'Define um bloco de código que sempre executa' },
  { label: 'throw', type: 'keyword', info: 'Lança uma exceção' },
  
  // Operadores
  { label: 'typeof', type: 'operator', info: 'Retorna o tipo de uma variável' },
  { label: 'instanceof', type: 'operator', info: 'Verifica se um objeto é instância de uma classe' },
  
  // Console
  { label: 'console.log', type: 'function', info: 'Exibe uma mensagem no console' },
  { label: 'console.error', type: 'function', info: 'Exibe um erro no console' },
  { label: 'console.warn', type: 'function', info: 'Exibe um aviso no console' },
  { label: 'console.info', type: 'function', info: 'Exibe uma informação no console' },
  
  // Métodos de Array comuns
  { label: 'Array.map', type: 'function', info: 'Cria um novo array com resultados da função' },
  { label: 'Array.filter', type: 'function', info: 'Filtra elementos do array' },
  { label: 'Array.find', type: 'function', info: 'Encontra o primeiro elemento que satisfaz a condição' },
  { label: 'Array.forEach', type: 'function', info: 'Executa uma função para cada elemento' },
  { label: 'Array.reduce', type: 'function', info: 'Reduz o array a um único valor' },
  
  // Métodos de String comuns
  { label: 'String.includes', type: 'function', info: 'Verifica se uma string contém outra' },
  { label: 'String.replace', type: 'function', info: 'Substitui parte de uma string' },
  { label: 'String.split', type: 'function', info: 'Divide uma string em um array' },
  { label: 'String.trim', type: 'function', info: 'Remove espaços em branco do início e fim' },
  
  // Objetos e JSON
  { label: 'JSON.parse', type: 'function', info: 'Converte uma string JSON em objeto' },
  { label: 'JSON.stringify', type: 'function', info: 'Converte um objeto em string JSON' },
];

/**
 * Função de autocomplete customizada que adiciona sugestões do contexto e palavras-chave JavaScript.
 * O autocomplete nativo do JavaScript também funcionará através da extensão javascript().
 */
const customAutocomplete = autocompletion({
  override: [
    (context: CompletionContext) => {
      const word = context.matchBefore(/[\w.]*/);
      if (!word) return null;
      
      const query = word.text.toLowerCase();
      
      // Combina sugestões do contexto e palavras-chave JavaScript
      const allCompletions = [...contextCompletions, ...javascriptKeywords];
      
      // Filtra sugestões baseado na query
      const filtered = allCompletions.filter((item) =>
        item.label.toLowerCase().startsWith(query) || item.label.toLowerCase().includes(query)
      );
      
      // Se não houver sugestões customizadas, retorna null para permitir autocomplete nativo
      if (filtered.length === 0) return null;
      
      return {
        from: word.from,
        options: filtered.map((item) => ({
          label: item.label,
          type: item.type,
          info: item.info,
        })),
      };
    },
  ],
});

/**
 * Modal para editar código JavaScript de script personalizado.
 * 
 * @param isOpen - Indica se o modal está aberto
 * @param scriptName - Nome do script existente (opcional)
 * @param scriptCode - Código do script existente (opcional)
 * @param onSave - Callback chamado ao salvar o script
 * @param onClose - Callback chamado ao fechar o modal
 */
export function ScriptEditorModal({
  isOpen,
  scriptName = '',
  scriptCode = '',
  onSave,
  onClose,
}: ScriptEditorModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(scriptName || '');
      setCode(scriptCode || '');
    }
  }, [isOpen, scriptName, scriptCode]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!code.trim()) {
      alert('Por favor, informe o código do script.');
      return;
    }
    onSave(name.trim() || 'Script Personalizado', code);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="bg-gray-900 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">
            {scriptName ? 'Editar Script' : 'Criar Script Personalizado'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200 transition-colors"
            aria-label="Fechar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Nome do Script */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nome do Script <span className="text-gray-500 text-xs">(Opcional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Ex: Validar CPF, Processar Dados, etc."
            />
          </div>

          {/* Editor de Código */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Código JavaScript <span className="text-red-400">*</span>
            </label>
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              <CodeMirror
                value={code}
                height="400px"
                theme={oneDark}
                extensions={[
                  javascript({ jsx: false }),
                  customAutocomplete,
                ]}
                onChange={(value) => setCode(value)}
                basicSetup={{
                  lineNumbers: true,
                  foldGutter: true,
                  dropCursor: false,
                  allowMultipleSelections: false,
                  indentOnInput: true,
                  bracketMatching: true,
                  closeBrackets: true,
                  autocompletion: true,
                  highlightSelectionMatches: true,
                }}
              />
            </div>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <p>
                O script deve retornar um objeto com <code className="bg-gray-800 px-1 rounded text-gray-300">success</code> (boolean) e{' '}
                <code className="bg-gray-800 px-1 rounded text-gray-300">result</code> (qualquer valor).
              </p>
              <p>
                Use <code className="bg-gray-800 px-1 rounded text-gray-300">context</code> para acessar variáveis do fluxo. Pressione{' '}
                <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-xs text-gray-300">Ctrl+Space</kbd> para ver sugestões.
              </p>
              <p className="text-gray-500 mt-2">
                Dica: Pressione <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-xs text-gray-300">Ctrl+S</kbd> ou{' '}
                <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-xs text-gray-300">Cmd+S</kbd> para salvar,{' '}
                <kbd className="px-1.5 py-0.5 bg-gray-800 rounded text-xs text-gray-300">Esc</kbd> para fechar.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-700 bg-gray-800">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Salvar Script
          </button>
        </div>
      </div>
    </div>
  );
}

