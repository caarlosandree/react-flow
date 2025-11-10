import { useState, useRef, useEffect, useCallback } from 'react';
import type { Node, Edge } from '@xyflow/react';
import type { NodeData, ChatMessage } from '@/types/flow';

interface ChatTesterProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onClose: () => void;
  onNodeHighlight: (nodeId: string | null) => void;
}

/**
 * Componente de Chat de Teste.
 */
export function ChatTester({ nodes, edges, onClose, onNodeHighlight }: ChatTesterProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [isWaitingInput, setIsWaitingInput] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /**
   * Encontra o nó inicial.
   * Prioriza nós do tipo 'start', caso contrário busca o primeiro nó sem conexões de entrada.
   */
  const findStartNode = useCallback((): Node<NodeData> | null => {
    if (nodes.length === 0) return null;

    // Prioriza nós do tipo 'start'
    const startTypeNode = nodes.find((n) => n.type === 'start');
    if (startTypeNode) {
      return startTypeNode;
    }

    const nodesWithIncomingEdges = new Set(edges.map((e) => e.target));
    const startNodes = nodes.filter((n) => !nodesWithIncomingEdges.has(n.id));

    if (startNodes.length > 0) {
      const messageNode = startNodes.find((n) => n.type === 'message' || n.type === 'open_message');
      return messageNode || startNodes[0];
    }

    return nodes[0];
  }, [nodes, edges]);

  /**
   * Encontra o próximo nó baseado nas conexões.
   */
  const findNextNode = useCallback(
    (fromNodeId: string, userInput?: string, conditionResult?: boolean): Node<NodeData> | null => {
      const outgoingEdges = edges.filter((e) => e.source === fromNodeId);

      if (outgoingEdges.length === 0) return null;

      const currentNode = nodes.find((n) => n.id === fromNodeId);
      if (currentNode?.type === 'condition') {
        const edge = outgoingEdges.find((e) => {
          if (conditionResult === true) return e.sourceHandle === 'true';
          if (conditionResult === false) return e.sourceHandle === 'false';
          return false;
        });
        if (edge) {
          return nodes.find((n) => n.id === edge.target) || null;
        }
        return nodes.find((n) => n.id === outgoingEdges[0].target) || null;
      }

      return nodes.find((n) => n.id === outgoingEdges[0].target) || null;
    },
    [nodes, edges]
  );

  /**
   * Avalia uma condição simples baseada na entrada do usuário.
   */
  const evaluateCondition = useCallback(
    (condition: string, userInput: string): boolean => {
      const lowerCondition = condition.toLowerCase();
      const lowerInput = userInput.toLowerCase();

      if (lowerCondition.includes('sim') || lowerCondition.includes('yes')) {
        return lowerInput.includes('sim') || lowerInput.includes('yes') || lowerInput === 's';
      }
      if (lowerCondition.includes('não') || lowerCondition.includes('no')) {
        return lowerInput.includes('não') || lowerInput.includes('no') || lowerInput === 'n';
      }

      const conditionWords = lowerCondition.split(/\s+/);
      return conditionWords.some((word) => lowerInput.includes(word));
    },
    []
  );

  /**
   * Processa um nó e avança o fluxo.
   */
  const processNode = useCallback(
    (node: Node<NodeData>, userInput?: string) => {
      setCurrentNodeId(node.id);
      onNodeHighlight(node.id);

      switch (node.type) {
        case 'message':
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-${Date.now()}`,
              type: 'bot',
              content: node.data.content || node.data.label,
              timestamp: new Date(),
              nodeId: node.id,
            },
          ]);
          setIsWaitingInput(true); // Pergunta aberta espera resposta do usuário
          break;

        case 'open_message':
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-${Date.now()}`,
              type: 'bot',
              content: node.data.content || node.data.label,
              timestamp: new Date(),
              nodeId: node.id,
            },
          ]);
          setIsWaitingInput(false);
          const nextNodeAfterOpenMessage = findNextNode(node.id);
          if (nextNodeAfterOpenMessage) {
            setTimeout(() => processNode(nextNodeAfterOpenMessage), 500);
          } else {
            setIsFinished(true);
            onNodeHighlight(null);
          }
          break;

        case 'condition':
          if (userInput !== undefined) {
            const result = evaluateCondition(
              node.data.condition || '',
              userInput
            );
            setMessages((prev) => [
              ...prev,
              {
                id: `sys-${Date.now()}`,
                type: 'system',
                content: `Condição avaliada: ${result ? 'Verdadeiro' : 'Falso'}`,
                timestamp: new Date(),
                nodeId: node.id,
              },
            ]);
            const nextNode = findNextNode(node.id, userInput, result);
            if (nextNode) {
              setTimeout(() => processNode(nextNode), 500);
            } else {
              setIsFinished(true);
              onNodeHighlight(null);
            }
          }
          break;

        case 'action':
          setMessages((prev) => [
            ...prev,
            {
              id: `sys-${Date.now()}`,
              type: 'system',
              content: `Ação executada: ${node.data.action || node.data.label}`,
              timestamp: new Date(),
              nodeId: node.id,
            },
          ]);
          setIsWaitingInput(false);
          const nextNodeAfterAction = findNextNode(node.id);
          if (nextNodeAfterAction) {
            setTimeout(() => processNode(nextNodeAfterAction), 500);
          } else {
            setIsFinished(true);
            onNodeHighlight(null);
          }
          break;

        case 'start':
          // Nó de início apenas passa para o próximo nó sem fazer nada
          setIsWaitingInput(false);
          const nextNodeAfterStart = findNextNode(node.id);
          if (nextNodeAfterStart) {
            setTimeout(() => processNode(nextNodeAfterStart), 500);
          } else {
            setIsFinished(true);
            onNodeHighlight(null);
          }
          break;

        case 'end':
          setMessages((prev) => [
            ...prev,
            {
              id: `sys-${Date.now()}`,
              type: 'system',
              content: 'Conversa finalizada.',
              timestamp: new Date(),
              nodeId: node.id,
            },
          ]);
          setIsFinished(true);
          setIsWaitingInput(false);
          onNodeHighlight(null);
          break;

        default:
          setIsWaitingInput(false);
          const nextNodeDefault = findNextNode(node.id);
          if (nextNodeDefault) {
            setTimeout(() => processNode(nextNodeDefault), 500);
          } else {
            setIsFinished(true);
            onNodeHighlight(null);
          }
      }
    },
    [findNextNode, evaluateCondition, onNodeHighlight]
  );

  /**
   * Envia mensagem do usuário.
   */
  const handleSendMessage = useCallback(() => {
    if (!inputValue.trim() || !isWaitingInput || !currentNodeId) return;

    const currentNode = nodes.find((n) => n.id === currentNodeId);
    if (!currentNode) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        type: 'user',
        content: inputValue,
        timestamp: new Date(),
      },
    ]);

    const userInput = inputValue;
    setInputValue('');

    if (currentNode.type === 'message' || currentNode.type === 'condition') {
      processNode(currentNode, userInput);
    }
  }, [inputValue, isWaitingInput, currentNodeId, nodes, processNode]);

  /**
   * Reinicia o teste.
   */
  const handleReset = useCallback(() => {
    setMessages([]);
    setInputValue('');
    setIsFinished(false);
    setIsWaitingInput(false);
    setCurrentNodeId(null);
    onNodeHighlight(null);
  }, [onNodeHighlight]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const startNode = findStartNode();
    if (startNode) {
      processNode(startNode);
    } else {
      setMessages([
        {
          id: 'error-1',
          type: 'system',
          content: 'Erro: Não foi possível encontrar um nó inicial.',
          timestamp: new Date(),
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-bold text-gray-900">Teste do Chat</h2>
            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
              Modo Teste
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleReset}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Reiniciar
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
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
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>Iniciando conversa...</p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : message.type === 'system'
                        ? 'bg-yellow-100 text-yellow-800 text-xs'
                        : 'bg-white text-gray-900 border border-gray-200'
                  }`}
                >
                  <div className="text-sm">{message.content}</div>
                  <div
                    className={`text-xs mt-1 ${
                      message.type === 'user'
                        ? 'text-blue-100'
                        : message.type === 'system'
                          ? 'text-yellow-600'
                          : 'text-gray-500'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString('pt-BR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
            {isWaitingInput && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 bg-white">
          {isFinished ? (
            <div className="text-center py-4">
              <p className="text-sm text-gray-600 mb-3">Conversa finalizada</p>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Testar Novamente
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={isWaitingInput ? 'Digite sua mensagem...' : 'Aguardando resposta do bot...'}
                disabled={!isWaitingInput}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              <button
                onClick={handleSendMessage}
                disabled={!isWaitingInput || !inputValue.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

