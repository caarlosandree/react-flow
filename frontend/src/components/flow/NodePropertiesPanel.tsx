import { useState } from 'react';
import type { Node } from '@xyflow/react';
import type { NodeData, ActionButton, YesNoAction, YesNoOptionType, ValidationType, ButtonActionType, IfCondition, HttpMethod, HttpHeader, PresetScriptType } from '@/types/flow';
import { ButtonModal } from './ButtonModal';
import { YesNoActionModal } from './YesNoActionModal';
import { AutocompleteInput } from './AutocompleteInput';
import { ScriptEditorModal } from './ScriptEditorModal';
import { TextEditorModal } from './TextEditorModal';

interface NodePropertiesPanelProps {
  node: Node<NodeData>;
  onUpdate: (nodeId: string, data: Partial<NodeData>) => void;
  onDelete: (nodeId: string) => void;
  onClose: () => void;
}

/**
 * Painel de propriedades do nó.
 */
export function NodePropertiesPanel({
  node,
  onUpdate,
  onDelete,
  onClose,
}: NodePropertiesPanelProps) {
  const [isButtonModalOpen, setIsButtonModalOpen] = useState(false);
  const [editingButton, setEditingButton] = useState<ActionButton | null>(null);
  const [draggedButtonId, setDraggedButtonId] = useState<string | null>(null);
  const [dragOverButtonId, setDragOverButtonId] = useState<string | null>(null);
  const [isPositiveActionModalOpen, setIsPositiveActionModalOpen] = useState(false);
  const [isNegativeActionModalOpen, setIsNegativeActionModalOpen] = useState(false);
  const [draggedConditionId, setDraggedConditionId] = useState<string | null>(null);
  const [dragOverConditionId, setDragOverConditionId] = useState<string | null>(null);
  const [headerInput, setHeaderInput] = useState('');
  const [isScriptEditorModalOpen, setIsScriptEditorModalOpen] = useState(false);
  const [isTextEditorModalOpen, setIsTextEditorModalOpen] = useState(false);
  const [textEditorConfig, setTextEditorConfig] = useState<{
    title: string;
    label: string;
    value: string;
    placeholder: string;
    field: string;
  } | null>(null);

  const handleAddButton = () => {
    setEditingButton(null);
    setIsButtonModalOpen(true);
  };

  const handleEditButton = (button: ActionButton) => {
    setEditingButton(button);
    setIsButtonModalOpen(true);
  };

  const handleSaveButton = (button: ActionButton) => {
    const currentButtons = node.data.buttons || [];
    const existingIndex = currentButtons.findIndex((b) => b.id === button.id);

    let updatedButtons: ActionButton[];
    if (existingIndex >= 0) {
      updatedButtons = [...currentButtons];
      updatedButtons[existingIndex] = button;
    } else {
      updatedButtons = [...currentButtons, button];
    }

    onUpdate(node.id, { buttons: updatedButtons });
  };

  const handleDeleteButton = (buttonId: string) => {
    const currentButtons = node.data.buttons || [];
    const updatedButtons = currentButtons.filter((b) => b.id !== buttonId);
    onUpdate(node.id, { buttons: updatedButtons });
  };

  const handleDragStart = (e: React.DragEvent, buttonId: string) => {
    setDraggedButtonId(buttonId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', buttonId);
  };

  const handleDragOver = (e: React.DragEvent, buttonId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedButtonId && draggedButtonId !== buttonId) {
      setDragOverButtonId(buttonId);
    }
  };

  const handleDragLeave = () => {
    setDragOverButtonId(null);
  };

  const handleDrop = (e: React.DragEvent, targetButtonId: string) => {
    e.preventDefault();
    setDragOverButtonId(null);

    if (!draggedButtonId || draggedButtonId === targetButtonId) {
      setDraggedButtonId(null);
      return;
    }

    const currentButtons = node.data.buttons || [];
    const draggedIndex = currentButtons.findIndex((b) => b.id === draggedButtonId);
    const targetIndex = currentButtons.findIndex((b) => b.id === targetButtonId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedButtonId(null);
      return;
    }

    const newButtons = [...currentButtons];
    const [removed] = newButtons.splice(draggedIndex, 1);
    newButtons.splice(targetIndex, 0, removed);

    onUpdate(node.id, { buttons: newButtons });
    setDraggedButtonId(null);
  };

  const handleDragEnd = () => {
    setDraggedButtonId(null);
    setDragOverButtonId(null);
  };

  const moveButton = (buttonId: string, direction: 'up' | 'down') => {
    const currentButtons = node.data.buttons || [];
    const currentIndex = currentButtons.findIndex((b) => b.id === buttonId);

    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= currentButtons.length) return;

    const newButtons = [...currentButtons];
    [newButtons[currentIndex], newButtons[newIndex]] = [
      newButtons[newIndex],
      newButtons[currentIndex],
    ];

    onUpdate(node.id, { buttons: newButtons });
  };

  const handleAddCondition = () => {
    const currentConditions = node.data.ifConditions || [];
    const newCondition: IfCondition = {
      id: `if-${Date.now()}`,
      value: '',
    };
    onUpdate(node.id, { ifConditions: [...currentConditions, newCondition] });
  };

  const handleDeleteCondition = (conditionId: string) => {
    const currentConditions = node.data.ifConditions || [];
    const updatedConditions = currentConditions.filter((c) => c.id !== conditionId);
    onUpdate(node.id, { ifConditions: updatedConditions });
  };

  const handleUpdateCondition = (conditionId: string, value: string) => {
    const currentConditions = node.data.ifConditions || [];
    const updatedConditions = currentConditions.map((c) =>
      c.id === conditionId ? { ...c, value } : c
    );
    onUpdate(node.id, { ifConditions: updatedConditions });
  };

  const handleConditionDragStart = (e: React.DragEvent, conditionId: string) => {
    setDraggedConditionId(conditionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', conditionId);
  };

  const handleConditionDragOver = (e: React.DragEvent, conditionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedConditionId && draggedConditionId !== conditionId) {
      setDragOverConditionId(conditionId);
    }
  };

  const handleConditionDragLeave = () => {
    setDragOverConditionId(null);
  };

  const handleConditionDrop = (e: React.DragEvent, targetConditionId: string) => {
    e.preventDefault();
    setDragOverConditionId(null);

    if (!draggedConditionId || draggedConditionId === targetConditionId) {
      setDraggedConditionId(null);
      return;
    }

    const currentConditions = node.data.ifConditions || [];
    const draggedIndex = currentConditions.findIndex((c) => c.id === draggedConditionId);
    const targetIndex = currentConditions.findIndex((c) => c.id === targetConditionId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedConditionId(null);
      return;
    }

    const newConditions = [...currentConditions];
    const [removed] = newConditions.splice(draggedIndex, 1);
    newConditions.splice(targetIndex, 0, removed);

    onUpdate(node.id, { ifConditions: newConditions });
    setDraggedConditionId(null);
  };

  const handleConditionDragEnd = () => {
    setDraggedConditionId(null);
    setDragOverConditionId(null);
  };

  const moveCondition = (conditionId: string, direction: 'up' | 'down') => {
    const currentConditions = node.data.ifConditions || [];
    const currentIndex = currentConditions.findIndex((c) => c.id === conditionId);

    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (newIndex < 0 || newIndex >= currentConditions.length) return;

    const newConditions = [...currentConditions];
    [newConditions[currentIndex], newConditions[newIndex]] = [
      newConditions[newIndex],
      newConditions[currentIndex],
    ];

    onUpdate(node.id, { ifConditions: newConditions });
  };

  const getActionLabel = (action: string): string => {
    const labels: Record<string, string> = {
      transfer_department: 'Transferir para departamento',
      transfer_agent: 'Transferir para atendente',
      submenu: 'Submenu',
      quick_reply: 'Resposta rápida',
      repeat_menu: 'Repetir menu',
      back: 'Voltar',
      end_conversation: 'Encerrar atendimento',
    };
    return labels[action] || action;
  };

  const handleAddHeader = () => {
    if (!headerInput.trim()) return;

    const parts = headerInput.split(':').map((s) => s.trim());
    if (parts.length < 2) {
      alert('Formato inválido. Use: "Chave: Valor"');
      return;
    }

    const key = parts[0];
    const value = parts.slice(1).join(':');

    if (!key || !value) {
      alert('Chave e valor são obrigatórios');
      return;
    }

    const currentHeaders = node.data.httpHeaders || [];
    const newHeader: HttpHeader = {
      id: `header-${Date.now()}`,
      key,
      value,
    };

    onUpdate(node.id, { httpHeaders: [...currentHeaders, newHeader] });
    setHeaderInput('');
  };

  const handleDeleteHeader = (headerId: string) => {
    const currentHeaders = node.data.httpHeaders || [];
    const updatedHeaders = currentHeaders.filter((h) => h.id !== headerId);
    onUpdate(node.id, { httpHeaders: updatedHeaders });
  };

  const handleHeaderKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddHeader();
    }
  };

  /**
   * Retorna o código do script pré-pronto selecionado.
   */
  const getPresetScriptCode = (presetType: PresetScriptType): string => {
    const scripts: Record<PresetScriptType, string> = {
      custom: '',
      validate_email: `// Valida se o email é válido
const email = context.input || '';
const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const isValid = emailRegex.test(email);
return { success: isValid, result: isValid ? 'Email válido' : 'Email inválido' };`,
      validate_cpf: `// Valida se o CPF é válido
const cpf = (context.input || '').replace(/[^0-9]/g, '');
if (cpf.length !== 11) {
  return { success: false, result: 'CPF deve ter 11 dígitos' };
}
// Validação básica de CPF
let sum = 0;
for (let i = 0; i < 9; i++) {
  sum += parseInt(cpf.charAt(i)) * (10 - i);
}
let digit = 11 - (sum % 11);
if (digit >= 10) digit = 0;
if (digit !== parseInt(cpf.charAt(9))) {
  return { success: false, result: 'CPF inválido' };
}
sum = 0;
for (let i = 0; i < 10; i++) {
  sum += parseInt(cpf.charAt(i)) * (11 - i);
}
digit = 11 - (sum % 11);
if (digit >= 10) digit = 0;
if (digit !== parseInt(cpf.charAt(10))) {
  return { success: false, result: 'CPF inválido' };
}
return { success: true, result: 'CPF válido' };`,
      format_phone: `// Formata telefone para (XX) XXXXX-XXXX
const phone = (context.input || '').replace(/[^0-9]/g, '');
if (phone.length === 10 || phone.length === 11) {
  const formatted = phone.length === 10
    ? phone.replace(/(\\d{2})(\\d{4})(\\d{4})/, '($1) $2-$3')
    : phone.replace(/(\\d{2})(\\d{5})(\\d{4})/, '($1) $2-$3');
  return { success: true, result: formatted };
}
return { success: false, result: 'Telefone inválido' };`,
      calculate_age: `// Calcula idade a partir da data de nascimento
const birthDate = new Date(context.input || '');
const today = new Date();
let age = today.getFullYear() - birthDate.getFullYear();
const monthDiff = today.getMonth() - birthDate.getMonth();
if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
  age--;
}
if (isNaN(age) || age < 0) {
  return { success: false, result: 'Data inválida' };
}
return { success: true, result: age };`,
      parse_json: `// Parseia string JSON e valida
try {
  const json = JSON.parse(context.input || '{}');
  return { success: true, result: json };
} catch (error) {
  return { success: false, result: 'JSON inválido' };
}`,
    };
    return scripts[presetType] || '';
  };

  const handlePresetScriptChange = (presetType: PresetScriptType) => {
    if (presetType === 'custom') {
      onUpdate(node.id, { presetScript: 'custom' });
    } else {
      const code = getPresetScriptCode(presetType);
      onUpdate(node.id, { presetScript: presetType, scriptCode: code });
    }
  };

  const handleSaveScript = (name: string, code: string) => {
    onUpdate(node.id, { scriptName: name, scriptCode: code });
    setIsScriptEditorModalOpen(false);
  };

  const handleSaveText = (text: string) => {
    if (!textEditorConfig) return;

    const { field } = textEditorConfig;

    if (field === 'content') {
      onUpdate(node.id, { content: text });
    } else if (field === 'text') {
      onUpdate(node.id, { text });
    } else if (field === 'question') {
      onUpdate(node.id, { question: text });
    } else if (field === 'executeAction.text') {
      const currentAction = node.data.executeAction;
      if (currentAction) {
        onUpdate(node.id, {
          executeAction: {
            ...currentAction,
            text,
          },
        });
      }
    } else if (field === 'executeAction.quickReply') {
      const currentAction = node.data.executeAction;
      if (currentAction) {
        onUpdate(node.id, {
          executeAction: {
            ...currentAction,
            quickReply: text,
          },
        });
      }
    }

    setIsTextEditorModalOpen(false);
    setTextEditorConfig(null);
  };

  return (
    <>
      <div className="w-80 bg-white border-l border-gray-200 shadow-lg overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Propriedades do Nó
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título
              </label>
              <input
                type="text"
                value={node.data.label}
                onChange={(e) => onUpdate(node.id, { label: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Título do nó"
              />
            </div>

            {(node.type === 'message' || node.type === 'open_message') && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {node.type === 'message' ? 'Pergunta' : 'Mensagem'}
                  </label>
                  <div className="relative">
                    <div
                      className="w-full min-h-[80px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      dangerouslySetInnerHTML={{ __html: node.data.content || '' }}
                    />
                    {!node.data.content && (
                      <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                        {node.type === 'message' ? 'Digite a pergunta...' : 'Digite a mensagem...'}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTextEditorConfig({
                          title: node.type === 'message' ? 'Editar Pergunta' : 'Editar Mensagem',
                          label: node.type === 'message' ? 'Pergunta' : 'Mensagem',
                          value: node.data.content || '',
                          placeholder: node.type === 'message' ? 'Digite a pergunta...' : 'Digite a mensagem...',
                          field: 'content',
                        });
                        setIsTextEditorModalOpen(true);
                      }}
                      className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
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

                {node.type === 'message' && (
                  <>
                    {/* Switch para ativar IA */}
                    <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Interação de IA
                        </label>
                        <p className="text-xs text-gray-500">
                          Utilizar IA para interpretação quando métodos estáticos não forem suficientes
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={node.data.useAI || false}
                          onChange={(e) => onUpdate(node.id, { useAI: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {/* Campo de variável de saída */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Variável de saída
                      </label>
                      <input
                        type="text"
                        value={node.data.outputVariable || ''}
                        onChange={(e) => onUpdate(node.id, { outputVariable: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Ex: nome_usuario, cpf_cliente"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Especifique em qual variável o resultado desta pergunta será armazenado
                      </p>
                    </div>

                    {/* Campo de tipo de validação */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipo de validação <span className="text-gray-400 text-xs">(Futura feature)</span>
                      </label>
                      <select
                        value={node.data.validationType || 'none'}
                        onChange={(e) => onUpdate(node.id, { validationType: e.target.value as ValidationType })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
                        disabled
                      >
                        <option value="none">Nenhuma</option>
                        <option value="cpf">CPF</option>
                        <option value="email">E-mail</option>
                        <option value="phone">Telefone</option>
                        <option value="date">Data</option>
                        <option value="gender">Sexo</option>
                        <option value="text">Apenas texto (requer IA)</option>
                      </select>
                      <p className="mt-1 text-xs text-gray-500">
                        Validação que será aplicada à resposta do usuário
                      </p>
                    </div>
                  </>
                )}
              </>
            )}

            {node.type === 'condition' && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Condições SE
                    </label>
                    <button
                      onClick={handleAddCondition}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 transition-colors"
                    >
                      + Adicionar SE
                    </button>
                  </div>

                  {node.data.ifConditions && node.data.ifConditions.length > 0 ? (
                    <div className="space-y-2">
                      {node.data.ifConditions.map((condition, index) => (
                        <div
                          key={condition.id}
                          draggable
                          onDragStart={(e) => handleConditionDragStart(e, condition.id)}
                          onDragOver={(e) => handleConditionDragOver(e, condition.id)}
                          onDragLeave={handleConditionDragLeave}
                          onDrop={(e) => handleConditionDrop(e, condition.id)}
                          onDragEnd={handleConditionDragEnd}
                          className={`flex items-center space-x-2 p-2 bg-gray-50 border rounded-lg transition-all cursor-move ${
                            draggedConditionId === condition.id
                              ? 'opacity-50 border-yellow-400'
                              : dragOverConditionId === condition.id
                                ? 'border-yellow-500 bg-yellow-50 shadow-md'
                                : 'border-gray-200'
                          }`}
                        >
                          <div className="flex flex-col items-center text-gray-400">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 8h16M4 16h16"
                              />
                            </svg>
                          </div>
                          <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              SE:
                            </label>
                            <input
                              type="text"
                              value={condition.value}
                              onChange={(e) => handleUpdateCondition(condition.id, e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                              placeholder="Ex: variavel == 'valor'"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </div>
                          <div className="flex items-center space-x-1">
                            {index > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveCondition(condition.id, 'up');
                                }}
                                className="p-1 text-gray-400 hover:text-yellow-600"
                                title="Mover para cima"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                              </button>
                            )}
                            {index < (node.data.ifConditions?.length || 0) - 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveCondition(condition.id, 'down');
                                }}
                                className="p-1 text-gray-400 hover:text-yellow-600"
                                title="Mover para baixo"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Tem certeza que deseja excluir esta condição?')) {
                                  handleDeleteCondition(condition.id);
                                }
                              }}
                              className="p-1 text-gray-400 hover:text-red-600"
                              title="Excluir"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 text-center py-4 border border-gray-200 rounded-lg bg-gray-50">
                      Nenhuma condição SE adicionada
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Condição SENÃO
                      </label>
                      <p className="text-xs text-gray-500">
                        Se nenhuma condição SE for verdadeira, direciona para outro bloco
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={node.data.elseCondition !== false}
                        onChange={(e) => onUpdate(node.id, { elseCondition: e.target.checked ? true : false })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-600"></div>
                    </label>
                  </div>
                </div>
              </>
            )}

            {node.type === 'action' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Texto <span className="text-gray-400 text-xs">(Opcional)</span>
                  </label>
                  <div className="relative">
                    <div
                      className="w-full min-h-[80px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      dangerouslySetInnerHTML={{ __html: node.data.text || '' }}
                    />
                    {!node.data.text && (
                      <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                        Digite o texto da ação...
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTextEditorConfig({
                          title: 'Editar Texto da Ação',
                          label: 'Texto',
                          value: node.data.text || '',
                          placeholder: 'Digite o texto da ação...',
                          field: 'text',
                        });
                        setIsTextEditorModalOpen(true);
                      }}
                      className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-purple-600 transition-colors"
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

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Botões
                    </label>
                    <button
                      onClick={handleAddButton}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      + Adicionar
                    </button>
                  </div>

                  {node.data.buttons && node.data.buttons.length > 0 ? (
                    <div className="space-y-2">
                      {node.data.buttons.map((button, index) => (
                        <div
                          key={button.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, button.id)}
                          onDragOver={(e) => handleDragOver(e, button.id)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, button.id)}
                          onDragEnd={handleDragEnd}
                          className={`flex items-center justify-between p-2 bg-gray-50 border rounded-lg transition-all cursor-move ${
                            draggedButtonId === button.id
                              ? 'opacity-50 border-purple-400'
                              : dragOverButtonId === button.id
                                ? 'border-purple-500 bg-purple-50 shadow-md'
                                : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center flex-1 min-w-0">
                            <div className="flex flex-col items-center mr-2 text-gray-400">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 8h16M4 16h16"
                                />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-gray-900 truncate">
                                {button.name}
                              </div>
                              {button.text && (
                                <div 
                                  className="text-xs text-gray-600 mt-0.5 line-clamp-1"
                                  dangerouslySetInnerHTML={{ __html: button.text }}
                                />
                              )}
                              <div className="text-xs text-gray-500 mt-0.5">
                                {getActionLabel(button.action)}
                                {button.action === 'transfer_department' && button.departmentId && (
                                  <span className="ml-1 text-purple-600">
                                    • {button.departmentId}
                                  </span>
                                )}
                                {button.action === 'transfer_agent' && button.agentId && (
                                  <span className="ml-1 text-purple-600">
                                    • {button.agentId}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            {index > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveButton(button.id, 'up');
                                }}
                                className="p-1 text-gray-400 hover:text-purple-600"
                                title="Mover para cima"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                              </button>
                            )}
                            {index < (node.data.buttons?.length || 0) - 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveButton(button.id, 'down');
                                }}
                                className="p-1 text-gray-400 hover:text-purple-600"
                                title="Mover para baixo"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditButton(button);
                              }}
                              className="p-1 text-gray-400 hover:text-blue-600"
                              title="Editar"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Tem certeza que deseja excluir este botão?')) {
                                  handleDeleteButton(button.id);
                                }
                              }}
                              className="p-1 text-gray-400 hover:text-red-600"
                              title="Excluir"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 text-center py-4 border border-gray-200 rounded-lg bg-gray-50">
                      Nenhum botão adicionado
                    </div>
                  )}
                </div>
              </>
            )}

            {node.type === 'yes_no' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pergunta <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div
                      className="w-full min-h-[60px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                      style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      dangerouslySetInnerHTML={{ __html: node.data.question || '' }}
                    />
                    {!node.data.question && (
                      <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                        Digite a pergunta para sim ou não...
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTextEditorConfig({
                          title: 'Editar Pergunta',
                          label: 'Pergunta',
                          value: node.data.question || '',
                          placeholder: 'Digite a pergunta para sim ou não...',
                          field: 'question',
                        });
                        setIsTextEditorModalOpen(true);
                      }}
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Opções de Resposta
                  </label>
                  <select
                    value={node.data.yesNoOption || 'sim_nao'}
                    onChange={(e) => onUpdate(node.id, { yesNoOption: e.target.value as YesNoOptionType })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="sim_nao">Sim / Não</option>
                    <option value="confirmar_cancelar">Confirmar / Cancelar</option>
                    <option value="aceitar_recusar">Aceitar / Recusar</option>
                    <option value="ok_cancelar">OK / Cancelar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ação para Resposta Positiva
                  </label>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 p-2 bg-green-50 border border-green-200 rounded-lg">
                      {node.data.positiveAction ? (
                        <div>
                          <div className="text-sm font-medium text-green-900">
                            {getActionLabel(node.data.positiveAction.type)}
                          </div>
                          {node.data.positiveAction.text && (
                            <div 
                              className="text-xs text-green-700 mt-0.5"
                              dangerouslySetInnerHTML={{ __html: node.data.positiveAction.text }}
                            />
                          )}
                          {node.data.positiveAction.quickReply && (
                            <div 
                              className="text-xs text-green-600 mt-0.5"
                              dangerouslySetInnerHTML={{ __html: node.data.positiveAction.quickReply }}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">Nenhuma ação configurada</div>
                      )}
                    </div>
                    <button
                      onClick={() => setIsPositiveActionModalOpen(true)}
                      className="px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      {node.data.positiveAction ? 'Editar' : 'Configurar'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ação para Resposta Negativa
                  </label>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 p-2 bg-red-50 border border-red-200 rounded-lg">
                      {node.data.negativeAction ? (
                        <div>
                          <div className="text-sm font-medium text-red-900">
                            {getActionLabel(node.data.negativeAction.type)}
                          </div>
                          {node.data.negativeAction.text && (
                            <div 
                              className="text-xs text-red-700 mt-0.5"
                              dangerouslySetInnerHTML={{ __html: node.data.negativeAction.text }}
                            />
                          )}
                          {node.data.negativeAction.quickReply && (
                            <div 
                              className="text-xs text-red-600 mt-0.5"
                              dangerouslySetInnerHTML={{ __html: node.data.negativeAction.quickReply }}
                            />
                          )}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">Nenhuma ação configurada</div>
                      )}
                    </div>
                    <button
                      onClick={() => setIsNegativeActionModalOpen(true)}
                      className="px-3 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      {node.data.negativeAction ? 'Editar' : 'Configurar'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Variável de Saída
                  </label>
                  <input
                    type="text"
                    value={node.data.outputVariable || ''}
                    onChange={(e) => onUpdate(node.id, { outputVariable: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="Ex: resposta_pergunta_1"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Especifique em qual variável o resultado desta pergunta será armazenado.
                  </p>
                </div>
              </>
            )}

            {node.type === 'execute_action' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Ação <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={node.data.executeAction?.type || ''}
                    onChange={(e) => {
                      const actionType = e.target.value as ButtonActionType;
                      if (!actionType) {
                        onUpdate(node.id, { executeAction: undefined });
                        return;
                      }
                      const currentAction = node.data.executeAction;
                      onUpdate(node.id, {
                        executeAction: {
                          type: actionType,
                          ...(currentAction?.text && { text: currentAction.text }),
                          // Limpa campos específicos ao mudar de ação
                          quickReply: undefined,
                          departmentId: undefined,
                          agentId: undefined,
                        },
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Selecione uma ação</option>
                    <option value="transfer_department">Transferir para departamento</option>
                    <option value="transfer_agent">Transferir para atendente</option>
                    <option value="submenu">Submenu</option>
                    <option value="quick_reply">Resposta rápida</option>
                    <option value="repeat_menu">Repetir menu</option>
                    <option value="back">Voltar</option>
                    <option value="end_conversation">Encerrar atendimento</option>
                  </select>
                </div>

                {node.data.executeAction?.type && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Texto <span className="text-gray-400 text-xs">(Opcional)</span>
                      </label>
                      <div className="relative">
                        <div
                          className="w-full min-h-[60px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                          style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                          dangerouslySetInnerHTML={{ __html: node.data.executeAction?.text || '' }}
                        />
                        {!node.data.executeAction?.text && (
                          <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                            Digite um texto opcional para esta ação...
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setTextEditorConfig({
                              title: 'Editar Texto da Ação',
                              label: 'Texto',
                              value: node.data.executeAction?.text || '',
                              placeholder: 'Digite um texto opcional para esta ação...',
                              field: 'executeAction.text',
                            });
                            setIsTextEditorModalOpen(true);
                          }}
                          className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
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

                    {node.data.executeAction?.type === 'quick_reply' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Resposta rápida <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <div
                            className="w-full min-h-[60px] px-3 py-2 pr-10 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 text-sm overflow-hidden"
                            style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                            dangerouslySetInnerHTML={{ __html: node.data.executeAction?.quickReply || '' }}
                          />
                          {!node.data.executeAction?.quickReply && (
                            <div className="absolute top-2 left-3 text-gray-400 text-sm pointer-events-none">
                              Digite a resposta que será enviada...
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setTextEditorConfig({
                                title: 'Editar Resposta Rápida',
                                label: 'Resposta rápida',
                                value: node.data.executeAction?.quickReply || '',
                                placeholder: 'Digite a resposta que será enviada...',
                                field: 'executeAction.quickReply',
                              });
                              setIsTextEditorModalOpen(true);
                            }}
                            className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-indigo-600 transition-colors"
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

                    {node.data.executeAction?.type === 'transfer_department' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Departamento <span className="text-red-500">*</span>
                        </label>
                        <AutocompleteInput
                          value={node.data.executeAction?.departmentId || ''}
                          onChange={(value) => {
                            const currentAction = node.data.executeAction;
                            if (!currentAction) return;
                            onUpdate(node.id, {
                              executeAction: {
                                ...currentAction,
                                departmentId: value,
                              },
                            });
                          }}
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

                    {node.data.executeAction?.type === 'transfer_agent' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Atendente <span className="text-red-500">*</span>
                        </label>
                        <AutocompleteInput
                          value={node.data.executeAction?.agentId || ''}
                          onChange={(value) => {
                            const currentAction = node.data.executeAction;
                            if (!currentAction) return;
                            onUpdate(node.id, {
                              executeAction: {
                                ...currentAction,
                                agentId: value,
                              },
                            });
                          }}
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
                  </>
                )}
              </>
            )}

            {node.type === 'http_request' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Método HTTP <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={node.data.httpMethod || 'GET'}
                    onChange={(e) => onUpdate(node.id, { httpMethod: e.target.value as HttpMethod })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    aria-label="Método HTTP"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                    <option value="PATCH">PATCH</option>
                    <option value="HEAD">HEAD</option>
                    <option value="OPTIONS">OPTIONS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={node.data.httpUrl || ''}
                    onChange={(e) => onUpdate(node.id, { httpUrl: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="https://api.exemplo.com/endpoint"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    É possível substituir partes da URL por variáveis de contexto
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cabeçalhos <span className="text-gray-400 text-xs">(Opcional)</span>
                  </label>
                  
                  <div className="flex space-x-2 mb-2">
                    <input
                      type="text"
                      value={headerInput}
                      onChange={(e) => setHeaderInput(e.target.value)}
                      onKeyDown={handleHeaderKeyDown}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="Chave: Valor"
                    />
                    <button
                      onClick={handleAddHeader}
                      className="px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                      title="Adicionar cabeçalho"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">
                    Digite no formato "Chave: Valor" e pressione ENTER para adicionar
                  </p>

                  {node.data.httpHeaders && node.data.httpHeaders.length > 0 ? (
                    <div className="space-y-2">
                      {node.data.httpHeaders.map((header) => (
                        <div
                          key={header.id}
                          className="flex items-center justify-between p-2 bg-gray-50 border border-gray-200 rounded-lg"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-gray-900 truncate">
                              {header.key}
                            </div>
                            <div className="text-xs text-gray-600 truncate">
                              {header.value}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeleteHeader(header.id)}
                            className="ml-2 p-1 text-gray-400 hover:text-red-600"
                            title="Excluir cabeçalho"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-500 text-center py-4 border border-gray-200 rounded-lg bg-gray-50">
                      Nenhum cabeçalho adicionado
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Variável de saída <span className="text-gray-400 text-xs">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={node.data.outputVariable || ''}
                    onChange={(e) => onUpdate(node.id, { outputVariable: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Ex: resposta_api, dados_usuario"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Especifique em qual variável o resultado deste bloco será armazenado
                  </p>
                </div>
              </>
            )}

            {node.type === 'script' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Script
                  </label>
                  <select
                    value={node.data.presetScript || 'custom'}
                    onChange={(e) => handlePresetScriptChange(e.target.value as PresetScriptType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    aria-label="Tipo de Script"
                  >
                    <option value="custom">Personalizado</option>
                    <option value="validate_email">Validar E-mail</option>
                    <option value="validate_cpf">Validar CPF</option>
                    <option value="format_phone">Formatar Telefone</option>
                    <option value="calculate_age">Calcular Idade</option>
                    <option value="parse_json">Parsear JSON</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Escolha um script pré-pronto ou escreva seu próprio código
                  </p>
                </div>

                {(node.data.presetScript || 'custom') === 'custom' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Script Personalizado
                    </label>
                    <div className="space-y-2">
                      {node.data.scriptName && (
                        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="text-xs font-medium text-gray-700">Nome:</div>
                          <div className="text-sm text-gray-900">{node.data.scriptName}</div>
                        </div>
                      )}
                      {node.data.scriptCode && (
                        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                          <div className="text-xs font-medium text-gray-700 mb-1">Código:</div>
                          <div className="text-xs text-gray-600 font-mono line-clamp-3">
                            {node.data.scriptCode}
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => setIsScriptEditorModalOpen(true)}
                        className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        {node.data.scriptCode ? 'Editar Script' : '+ Criar Script'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Código JavaScript <span className="text-gray-400 text-xs">(Pré-pronto - Editável)</span>
                    </label>
                    <textarea
                      value={node.data.scriptCode || ''}
                      onChange={(e) => onUpdate(node.id, { scriptCode: e.target.value })}
                      rows={12}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-mono text-sm"
                      placeholder="Código do script pré-pronto..."
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Este é um script pré-pronto que você pode editar. Ou mude para "Personalizado" para criar seu próprio código usando o editor completo.
                    </p>
                  </div>
                )}

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-xs font-medium text-blue-900 mb-1">
                    Saídas do Script:
                  </div>
                  <div className="text-xs text-blue-700 space-y-1">
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      <span>Sucesso: quando <code className="bg-blue-100 px-1 rounded">success === true</code></span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      <span>Falha: quando <code className="bg-blue-100 px-1 rounded">success === false</code> ou ocorre erro</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="pt-4 border-t border-gray-200">
              <div className="text-xs text-gray-500 space-y-1">
                <div>ID: {node.id}</div>
                <div>Tipo: {node.type}</div>
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm('Tem certeza que deseja excluir este nó?')) {
                  onDelete(node.id);
                }
              }}
              className="w-full px-4 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              Excluir Nó
            </button>
          </div>
        </div>
      </div>

      <ButtonModal
        isOpen={isButtonModalOpen}
        button={editingButton}
        onSave={handleSaveButton}
        onClose={() => {
          setIsButtonModalOpen(false);
          setEditingButton(null);
        }}
      />

      <YesNoActionModal
        isOpen={isPositiveActionModalOpen}
        action={node.data.positiveAction || null}
        title="Configurar Ação para Resposta Positiva"
        onSave={(action) => onUpdate(node.id, { positiveAction: action })}
        onClose={() => setIsPositiveActionModalOpen(false)}
      />

      <YesNoActionModal
        isOpen={isNegativeActionModalOpen}
        action={node.data.negativeAction || null}
        title="Configurar Ação para Resposta Negativa"
        onSave={(action) => onUpdate(node.id, { negativeAction: action })}
        onClose={() => setIsNegativeActionModalOpen(false)}
      />

      <ScriptEditorModal
        isOpen={isScriptEditorModalOpen}
        scriptName={node.data.scriptName}
        scriptCode={node.data.scriptCode}
        onSave={handleSaveScript}
        onClose={() => setIsScriptEditorModalOpen(false)}
      />

      {textEditorConfig && (
        <TextEditorModal
          isOpen={isTextEditorModalOpen}
          title={textEditorConfig.title}
          label={textEditorConfig.label}
          value={textEditorConfig.value}
          placeholder={textEditorConfig.placeholder}
          onSave={handleSaveText}
          onClose={() => {
            setIsTextEditorModalOpen(false);
            setTextEditorConfig(null);
          }}
        />
      )}
    </>
  );
}

