import { useState, useEffect } from 'react';
import type { YesNoAction, ButtonActionType } from '@/types/flow';
import { AutocompleteInput } from './AutocompleteInput';
import { TextEditorModal } from './TextEditorModal';

interface YesNoActionModalProps {
  isOpen: boolean;
  action?: YesNoAction | null;
  title: string;
  onSave: (action: YesNoAction) => void;
  onClose: () => void;
}

/**
 * Modal para configurar ação de resposta positiva/negativa.
 * 
 * @param isOpen - Indica se o modal está aberto
 * @param action - Ação existente para edição (opcional)
 * @param title - Título do modal
 * @param onSave - Callback chamado ao salvar a ação
 * @param onClose - Callback chamado ao fechar o modal
 */
export function YesNoActionModal({
  isOpen,
  action,
  title,
  onSave,
  onClose,
}: YesNoActionModalProps) {
  const [actionType, setActionType] = useState<ButtonActionType>('quick_reply');
  const [text, setText] = useState('');
  const [quickReply, setQuickReply] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [agentId, setAgentId] = useState('');
  const [isTextEditorOpen, setIsTextEditorOpen] = useState(false);
  const [isQuickReplyEditorOpen, setIsQuickReplyEditorOpen] = useState(false);

  useEffect(() => {
    if (action) {
      setActionType(action.type);
      setText(action.text || '');
      setQuickReply(action.quickReply || '');
      setDepartmentId(action.departmentId || '');
      setAgentId(action.agentId || '');
    } else {
      setActionType('quick_reply');
      setText('');
      setQuickReply('');
      setDepartmentId('');
      setAgentId('');
    }
  }, [action, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (actionType === 'quick_reply' && !quickReply.trim()) {
      alert('Por favor, informe a resposta rápida.');
      return;
    }

    if (actionType === 'transfer_department' && !departmentId.trim()) {
      alert('Por favor, selecione o departamento.');
      return;
    }

    if (actionType === 'transfer_agent' && !agentId.trim()) {
      alert('Por favor, selecione o atendente.');
      return;
    }

    const actionData: YesNoAction = {
      type: actionType,
      ...(text.trim() && { text: text.trim() }),
      ...(actionType === 'quick_reply' && { quickReply: quickReply.trim() }),
      ...(actionType === 'transfer_department' && departmentId.trim() && { departmentId: departmentId.trim() }),
      ...(actionType === 'transfer_agent' && agentId.trim() && { agentId: agentId.trim() }),
    };

    onSave(actionData);
    onClose();
  };

  const actionOptions: { value: ButtonActionType; label: string }[] = [
    { value: 'transfer_department', label: 'Transferir para departamento' },
    { value: 'transfer_agent', label: 'Transferir para atendente' },
    { value: 'submenu', label: 'Submenu' },
    { value: 'quick_reply', label: 'Resposta rápida' },
    { value: 'repeat_menu', label: 'Repetir menu' },
    { value: 'back', label: 'Voltar' },
    { value: 'end_conversation', label: 'Encerrar atendimento' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Fechar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ação <span className="text-red-500">*</span>
              </label>
              <select
                value={actionType}
                onChange={(e) => {
                  setActionType(e.target.value as ButtonActionType);
                  setQuickReply('');
                  setDepartmentId('');
                  setAgentId('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                {actionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Texto <span className="text-gray-400 text-xs">(Opcional)</span>
              </label>
              <div className="relative">
                <div
                  className="w-full min-h-[60px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                  style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                  dangerouslySetInnerHTML={{ __html: text || '' }}
                />
                {!text && (
                  <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                    Digite um texto opcional para esta ação...
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setIsTextEditorOpen(true)}
                  className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-orange-600 transition-colors"
                  title="Abrir editor completo"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {actionType === 'quick_reply' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resposta rápida <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div
                    className="w-full min-h-[60px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                    style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                    dangerouslySetInnerHTML={{ __html: quickReply || '' }}
                  />
                  {!quickReply && (
                    <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                      Digite a resposta que será enviada...
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsQuickReplyEditorOpen(true)}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-orange-600 transition-colors"
                    title="Abrir editor completo"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {actionType === 'transfer_department' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Departamento <span className="text-red-500">*</span>
                </label>
                <AutocompleteInput
                  value={departmentId}
                  onChange={setDepartmentId}
                  options={[
                    { value: 'suporte', label: 'Suporte' },
                    { value: 'vendas', label: 'Vendas' },
                    { value: 'financeiro', label: 'Financeiro' },
                    { value: 'tecnico', label: 'Técnico' },
                  ]}
                  placeholder="Digite ou selecione um departamento"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Nota: Esta lista será substituída por dados reais da API futuramente.
                </p>
              </div>
            )}

            {actionType === 'transfer_agent' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Atendente <span className="text-red-500">*</span>
                </label>
                <AutocompleteInput
                  value={agentId}
                  onChange={setAgentId}
                  options={[
                    { value: 'agent-1', label: 'João Silva' },
                    { value: 'agent-2', label: 'Maria Santos' },
                    { value: 'agent-3', label: 'Pedro Oliveira' },
                    { value: 'agent-4', label: 'Ana Costa' },
                  ]}
                  placeholder="Digite ou selecione um atendente"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Nota: Esta lista será substituída por dados reais da API futuramente.
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>

      <TextEditorModal
        isOpen={isTextEditorOpen}
        title="Editar Texto da Ação"
        label="Texto"
        value={text}
        placeholder="Digite um texto opcional para esta ação..."
        onSave={(newText) => {
          setText(newText);
          setIsTextEditorOpen(false);
        }}
        onClose={() => setIsTextEditorOpen(false)}
      />

      <TextEditorModal
        isOpen={isQuickReplyEditorOpen}
        title="Editar Resposta Rápida"
        label="Resposta rápida"
        value={quickReply}
        placeholder="Digite a resposta que será enviada..."
        onSave={(newQuickReply) => {
          setQuickReply(newQuickReply);
          setIsQuickReplyEditorOpen(false);
        }}
        onClose={() => setIsQuickReplyEditorOpen(false)}
      />
    </div>
  );
}

