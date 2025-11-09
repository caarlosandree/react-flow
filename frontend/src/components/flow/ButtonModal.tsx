import { useState, useEffect } from 'react';
import type { ActionButton, ButtonActionType } from '@/types/flow';
import { AutocompleteInput } from './AutocompleteInput';

interface ButtonModalProps {
  isOpen: boolean;
  button?: ActionButton | null;
  onSave: (button: ActionButton) => void;
  onClose: () => void;
}

/**
 * Modal para adicionar ou editar um botão de ação.
 * 
 * @param isOpen - Indica se o modal está aberto
 * @param button - Botão existente para edição (opcional)
 * @param onSave - Callback chamado ao salvar o botão
 * @param onClose - Callback chamado ao fechar o modal
 */
export function ButtonModal({ isOpen, button, onSave, onClose }: ButtonModalProps) {
  const [name, setName] = useState('');
  const [action, setAction] = useState<ButtonActionType>('quick_reply');
  const [text, setText] = useState('');
  const [quickReply, setQuickReply] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [agentId, setAgentId] = useState('');

  useEffect(() => {
    if (button) {
      setName(button.name);
      setAction(button.action);
      setText(button.text || '');
      setQuickReply(button.quickReply || '');
      setDepartmentId(button.departmentId || '');
      setAgentId(button.agentId || '');
    } else {
      setName('');
      setAction('quick_reply');
      setText('');
      setQuickReply('');
      setDepartmentId('');
      setAgentId('');
    }
  }, [button, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name.trim()) {
      alert('Por favor, informe o nome do botão.');
      return;
    }

    if (action === 'quick_reply' && !quickReply.trim()) {
      alert('Por favor, informe a resposta rápida.');
      return;
    }

    if (action === 'transfer_department' && !departmentId.trim()) {
      alert('Por favor, selecione o departamento.');
      return;
    }

    if (action === 'transfer_agent' && !agentId.trim()) {
      alert('Por favor, selecione o atendente.');
      return;
    }

    const buttonData: ActionButton = {
      id: button?.id || `btn-${Date.now()}`,
      name: name.trim(),
      action,
      ...(text.trim() && { text: text.trim() }),
      ...(action === 'quick_reply' && { quickReply: quickReply.trim() }),
      ...(action === 'transfer_department' && departmentId.trim() && { departmentId: departmentId.trim() }),
      ...(action === 'transfer_agent' && agentId.trim() && { agentId: agentId.trim() }),
    };

    onSave(buttonData);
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
            <h2 className="text-lg font-semibold text-gray-900">
              {button ? 'Editar Botão' : 'Adicionar Botão'}
            </h2>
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
                Nome do botão <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="Ex: Falar com atendente"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ação <span className="text-red-500">*</span>
              </label>
              <select
                value={action}
                onChange={(e) => {
                  setAction(e.target.value as ButtonActionType);
                  setQuickReply('');
                  setDepartmentId('');
                  setAgentId('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                placeholder="Digite um texto opcional para este botão..."
              />
            </div>

            {action === 'quick_reply' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resposta rápida <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={quickReply}
                  onChange={(e) => setQuickReply(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                  placeholder="Digite a resposta que será enviada quando o usuário clicar neste botão..."
                />
              </div>
            )}

            {action === 'transfer_department' && (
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

            {action === 'transfer_agent' && (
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
              className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

