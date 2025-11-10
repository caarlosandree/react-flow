import { useState, useEffect, useRef } from 'react';

interface TextEditorModalProps {
  isOpen: boolean;
  title?: string;
  label?: string;
  value?: string;
  placeholder?: string;
  onSave: (text: string) => void;
  onClose: () => void;
}

/**
 * Executa um comando de formatação do documento.
 */
const execCommand = (command: string, value?: string) => {
  document.execCommand(command, false, value);
};

/**
 * Verifica se um comando está ativo.
 */
const isCommandActive = (command: string): boolean => {
  return document.queryCommandState(command);
};

/**
 * Lista de emotes populares organizados por categoria.
 */
const EMOJI_CATEGORIES = {
  faces: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓'],
  gestures: ['👋', '🤚', '🖐', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
  hearts: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'],
  objects: ['⭐', '🌟', '✨', '💫', '💥', '💢', '💯', '🔥', '💤', '💨', '💦', '💧', '🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '🥈', '🥉'],
};

/**
 * Modal para editar textos que aparecem no chat com suporte a emotes.
 * 
 * @param isOpen - Indica se o modal está aberto
 * @param title - Título do modal (opcional)
 * @param label - Label do campo de texto (opcional)
 * @param value - Valor inicial do texto (opcional)
 * @param placeholder - Placeholder do campo de texto (opcional)
 * @param onSave - Callback chamado ao salvar o texto
 * @param onClose - Callback chamado ao fechar o modal
 */
export function TextEditorModal({
  isOpen,
  title = 'Editar Texto',
  label = 'Texto',
  value = '',
  placeholder = 'Digite o texto...',
  onSave,
  onClose,
}: TextEditorModalProps) {
  const [htmlContent, setHtmlContent] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [activeCategory, setActiveCategory] = useState<keyof typeof EMOJI_CATEGORIES>('faces');
  const editorRef = useRef<HTMLDivElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const [toolbarState, setToolbarState] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
  });

  useEffect(() => {
    if (isOpen && editorRef.current) {
      // Converte texto simples para HTML se necessário
      const initialContent = value || '';
      // Se já é HTML, usa diretamente; senão, converte quebras de linha
      const htmlValue = initialContent.includes('<') 
        ? initialContent 
        : initialContent.replace(/\n/g, '<br>');
      
      editorRef.current.innerHTML = htmlValue;
      setHtmlContent(htmlValue);
      setShowEmojis(false);
      
      // Foca no editor após um pequeno delay
      setTimeout(() => {
        editorRef.current?.focus();
      }, 100);
    }
  }, [isOpen, value]);

  useEffect(() => {
    // Atualiza estado da toolbar quando a seleção muda
    const updateToolbarState = () => {
      if (editorRef.current) {
        setToolbarState({
          bold: isCommandActive('bold'),
          italic: isCommandActive('italic'),
          underline: isCommandActive('underline'),
          strikethrough: isCommandActive('strikeThrough'),
        });
      }
    };

    const editor = editorRef.current;
    if (editor) {
      editor.addEventListener('mouseup', updateToolbarState);
      editor.addEventListener('keyup', updateToolbarState);
      editor.addEventListener('selectionchange', updateToolbarState);
    }

    return () => {
      if (editor) {
        editor.removeEventListener('mouseup', updateToolbarState);
        editor.removeEventListener('keyup', updateToolbarState);
        editor.removeEventListener('selectionchange', updateToolbarState);
      }
    };
  }, [isOpen]);

  // Fecha o popover de emojis ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showEmojis &&
        emojiPickerRef.current &&
        emojiButtonRef.current &&
        !emojiPickerRef.current.contains(event.target as Node) &&
        !emojiButtonRef.current.contains(event.target as Node)
      ) {
        setShowEmojis(false);
      }
    };

    if (showEmojis) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojis]);

  if (!isOpen) return null;

  const handleSave = () => {
    const content = editorRef.current?.innerHTML || '';
    onSave(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && !showEmojis) {
      onClose();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      handleSave();
    }
  };

  const handleFormat = (command: string, value?: string) => {
    editorRef.current?.focus();
    execCommand(command, value);
    // Atualiza estado da toolbar
    setTimeout(() => {
      setToolbarState({
        bold: isCommandActive('bold'),
        italic: isCommandActive('italic'),
        underline: isCommandActive('underline'),
        strikethrough: isCommandActive('strikeThrough'),
      });
    }, 0);
  };

  const insertEmoji = (emoji: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = document.createTextNode(emoji);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.setEndAfter(textNode);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editor.innerHTML += emoji;
    }
    
    // Atualiza o conteúdo
    setHtmlContent(editor.innerHTML);
  };

  const handleInput = () => {
    if (editorRef.current) {
      setHtmlContent(editorRef.current.innerHTML);
    }
  };


  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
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
          {/* Label */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {label}
            </label>
            
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-2 border-b border-gray-200 pb-2 relative">
              <div className="flex items-center space-x-1 flex-wrap gap-1">
                {/* Formatação de texto */}
                <div className="flex items-center border-r border-gray-300 pr-1 mr-1">
                  <button
                    type="button"
                    onClick={() => handleFormat('bold')}
                    className={`p-2 rounded transition-colors ${
                      toolbarState.bold
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title="Negrito (Ctrl+B)"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('italic')}
                    className={`p-2 rounded transition-colors ${
                      toolbarState.italic
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title="Itálico (Ctrl+I)"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('underline')}
                    className={`p-2 rounded transition-colors ${
                      toolbarState.underline
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title="Sublinhado (Ctrl+U)"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19h14M5 5h14M5 12h14" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('strikeThrough')}
                    className={`p-2 rounded transition-colors ${
                      toolbarState.strikethrough
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title="Tachado"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                    </svg>
                  </button>
                </div>

                {/* Listas */}
                <div className="flex items-center border-r border-gray-300 pr-1 mr-1">
                  <button
                    type="button"
                    onClick={() => handleFormat('insertUnorderedList')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Lista com marcadores"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('insertOrderedList')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Lista numerada"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                  </button>
                </div>

                {/* Parágrafos e alinhamento */}
                <div className="flex items-center border-r border-gray-300 pr-1 mr-1">
                  <button
                    type="button"
                    onClick={() => handleFormat('formatBlock', '<p>')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Parágrafo"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('justifyLeft')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Alinhar à esquerda"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M3 18h18M3 6h18" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('justifyCenter')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Centralizar"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M10 14h8M3 18h18M3 6h18" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormat('justifyRight')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Alinhar à direita"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M13 14h8M3 18h18M3 6h18" />
                    </svg>
                  </button>
                </div>

                {/* Outras opções */}
                <div className="flex items-center border-r border-gray-300 pr-1 mr-1">
                  <button
                    type="button"
                    onClick={() => handleFormat('removeFormat')}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Remover formatação"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = prompt('Digite a URL:');
                      if (url) handleFormat('createLink', url);
                    }}
                    className="p-2 rounded text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Inserir link"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                  </button>
                </div>

                {/* Emojis */}
                <div className="relative">
                  <button
                    ref={emojiButtonRef}
                    type="button"
                    onClick={() => setShowEmojis(!showEmojis)}
                    className={`p-2 rounded transition-colors ${
                      showEmojis
                        ? 'bg-blue-100 text-blue-600'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title="Inserir emoji"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </button>

                  {/* Emoji Picker Popover */}
                  {showEmojis && (
                    <div
                      ref={emojiPickerRef}
                      className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-50"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Categorias */}
                      <div className="flex items-center space-x-1 p-2 border-b border-gray-200 bg-gray-50 rounded-t-lg">
                        {Object.keys(EMOJI_CATEGORIES).map((category) => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => setActiveCategory(category as keyof typeof EMOJI_CATEGORIES)}
                            className={`px-2 py-1.5 text-sm rounded transition-colors ${
                              activeCategory === category
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                            title={category === 'faces' ? 'Faces' : category === 'gestures' ? 'Gestos' : category === 'hearts' ? 'Corações' : 'Objetos'}
                          >
                            {category === 'faces' && '😀'}
                            {category === 'gestures' && '👋'}
                            {category === 'hearts' && '❤️'}
                            {category === 'objects' && '⭐'}
                          </button>
                        ))}
                      </div>

                      {/* Emojis */}
                      <div className="p-3 max-h-64 overflow-y-auto">
                        <div className="grid grid-cols-8 gap-1">
                          {EMOJI_CATEGORIES[activeCategory].map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                insertEmoji(emoji);
                                setShowEmojis(false);
                              }}
                              className="p-2 text-xl hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                              title={emoji}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500">
                {editorRef.current?.textContent?.length || 0} caractere{(editorRef.current?.textContent?.length || 0) !== 1 ? 's' : ''}
              </div>
            </div>

            {/* Rich Text Editor */}
            <div
              ref={editorRef}
              contentEditable
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              className="w-full min-h-[300px] max-h-[400px] px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 overflow-y-auto text-gray-900 outline-none"
              style={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
              data-placeholder={placeholder}
              suppressContentEditableWarning
            />
            
            <style>{`
              [contenteditable][data-placeholder]:empty:before {
                content: attr(data-placeholder);
                color: #9ca3af;
                pointer-events: none;
              }
              [contenteditable] ul, [contenteditable] ol {
                margin-left: 1.5rem;
                margin-top: 0.5rem;
                margin-bottom: 0.5rem;
              }
              [contenteditable] p {
                margin-top: 0.5rem;
                margin-bottom: 0.5rem;
              }
              [contenteditable] p:first-child {
                margin-top: 0;
              }
              [contenteditable] p:last-child {
                margin-bottom: 0;
              }
            `}</style>
            
            <div className="mt-2 text-xs text-gray-500 space-y-1">
              <p>
                Dica: Pressione <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Ctrl+S</kbd> ou{' '}
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Cmd+S</kbd> para salvar,{' '}
                <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Esc</kbd> para fechar.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

