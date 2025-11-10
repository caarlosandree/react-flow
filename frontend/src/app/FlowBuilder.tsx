import { useCallback, useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { addEdge, useNodesState, useEdgesState, type Edge, type Node } from '@xyflow/react';
import { projectsService, flowsService } from '@/services/projects.service';
import { AppSidebar } from '@/components/AppSidebar';
import type { NodeData, ValidationResult } from '@/types/flow';
import { validateFlow } from '@/utils/flow/validation';
import { exportFlow, importFlow } from '@/utils/flow/export';
import { snapToGrid, GRID_SIZE } from '@/utils/flow/grid';

const NODE_HORIZONTAL_SPACING = GRID_SIZE * 12;
const NODE_VERTICAL_SPACING = GRID_SIZE * 8;
const DEFAULT_CANVAS_START = snapToGrid({ x: 260, y: 140 });
import { organizeNodesIntelligently } from '@/utils/flow/layout';
import {
  BlocksSidebar,
  FlowCanvas,
  ChatTester,
  FlowPreview,
  NodePropertiesPanel,
  EdgePropertiesPanel,
  ValidationModal,
  availableBlocks,
} from '@/components/flow';

/**
 * Página do construtor de fluxos.
 * 
 * Permite criar e editar fluxos de conversa visualmente usando React Flow.
 */
export function FlowBuilderPage() {
  const navigate = useNavigate();
  const { id: projectId } = useParams<{ id: string }>();
  const [projectName, setProjectName] = useState<string>('');
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<NodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<Node<NodeData> | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showPreview, setShowPreview] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [showChatTest, setShowChatTest] = useState(false);
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isNodeSearchOpen, setIsNodeSearchOpen] = useState(false);
  const [nodeSearchTerm, setNodeSearchTerm] = useState('');
  const [foundNodeIds, setFoundNodeIds] = useState<string[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState(0);
  const nodeSearchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProjectAndFlow = useCallback(async (projectId: string) => {
    try {
      setIsLoading(true);
      const [project, flow] = await Promise.all([
        projectsService.getById(projectId),
        flowsService.getActive(projectId).catch(() => null),
      ]);

      setProjectName(project.name);

      if (flow && flow.definition) {
        const definition = flow.definition as { nodes?: Node<NodeData>[]; edges?: Edge[] };
        if (definition.nodes) {
          setNodes(definition.nodes);
        }
        if (definition.edges) {
          // Garante que todas as edges tenham o tipo smoothstep
          setEdges(definition.edges.map((edge) => ({ ...edge, type: edge.type || 'smoothstep' })));
        }
      } else {
        setNodes([
          {
            id: 'start-1',
            type: 'start',
            position: { x: 250, y: 100 },
            data: { label: 'Início' },
          },
        ]);
        setEdges([]);
      }
    } catch (error) {
      console.error('Erro ao carregar projeto:', error);
      alert('Erro ao carregar projeto. Tente novamente.');
      navigate('/app/projects');
    } finally {
      setIsLoading(false);
    }
  }, [navigate, setNodes, setEdges]);

  useEffect(() => {
    if (projectId) {
      loadProjectAndFlow(projectId);
    }
  }, [projectId, loadProjectAndFlow]);

  /**
   * Foca no input quando a busca de nós é aberta.
   */
  useEffect(() => {
    if (isNodeSearchOpen && nodeSearchInputRef.current) {
      nodeSearchInputRef.current.focus();
    }
  }, [isNodeSearchOpen]);

  /**
   * Filtra os nós baseado no termo de busca.
   */
  useEffect(() => {
    if (!nodeSearchTerm.trim()) {
      setFoundNodeIds([]);
      setCurrentResultIndex(0);
      setHighlightedNodeId(null);
      return;
    }

    const term = nodeSearchTerm.toLowerCase();
    const found = nodes
      .filter((node) => {
        const label = node.data.label?.toLowerCase() || '';
        const content = (node.data.content as string)?.toLowerCase() || '';
        return label.includes(term) || content.includes(term);
      })
      .map((node) => node.id);

    setFoundNodeIds(found);
    setCurrentResultIndex(0);

    if (found.length > 0) {
      setHighlightedNodeId(found[0]);
    } else {
      setHighlightedNodeId(null);
    }
  }, [nodeSearchTerm, nodes]);

  /**
   * Navega para o próximo resultado da busca.
   */
  const navigateToNextResult = useCallback(() => {
    if (foundNodeIds.length === 0) return;
    const nextIndex = (currentResultIndex + 1) % foundNodeIds.length;
    setCurrentResultIndex(nextIndex);
    setHighlightedNodeId(foundNodeIds[nextIndex]);
  }, [foundNodeIds, currentResultIndex]);

  /**
   * Navega para o resultado anterior da busca.
   */
  const navigateToPreviousResult = useCallback(() => {
    if (foundNodeIds.length === 0) return;
    const prevIndex = (currentResultIndex - 1 + foundNodeIds.length) % foundNodeIds.length;
    setCurrentResultIndex(prevIndex);
    setHighlightedNodeId(foundNodeIds[prevIndex]);
  }, [foundNodeIds, currentResultIndex]);

  /**
   * Fecha a busca e limpa os resultados.
   */
  const closeNodeSearch = useCallback(() => {
    setIsNodeSearchOpen(false);
    setNodeSearchTerm('');
    setFoundNodeIds([]);
    setCurrentResultIndex(0);
    setHighlightedNodeId(null);
  }, []);

  const handleSave = useCallback(async () => {
    if (!projectId) return;

    const validation = validateFlow(nodes, edges);
    if (!validation.isValid) {
      setValidationResult(validation);
      setShowValidation(true);
      alert('O fluxo possui erros. Corrija-os antes de salvar.');
      return;
    }

    try {
      setIsSaving(true);
      setSaveStatus('saving');

      const definition = { nodes, edges };

      try {
        const activeFlow = await flowsService.getActive(projectId);
        await flowsService.update(projectId, activeFlow.id, {
          definition,
          isActive: true,
        });
      } catch {
        await flowsService.create(projectId, {
          definition,
        });
      }

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      console.error('Erro ao salvar fluxo:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsSaving(false);
    }
  }, [projectId, nodes, edges]);

  const handleExport = useCallback(() => {
    const json = exportFlow(nodes, edges);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flow-${projectName}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [nodes, edges, projectName]);

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
      if (selectedEdge?.id === edgeId) {
        setSelectedEdge(null);
      }
    },
    [selectedEdge, setEdges]
  );

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) =>
        eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      if (selectedNode?.id === nodeId) {
        setSelectedNode(null);
      }
      if (selectedEdge && (selectedEdge.source === nodeId || selectedEdge.target === nodeId)) {
        setSelectedEdge(null);
      }
    },
    [selectedNode, selectedEdge, setNodes, setEdges]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }

      if (e.key === 'Delete' && selectedNode) {
        deleteNode(selectedNode.id);
      }

      if (e.key === 'Delete' && selectedEdge) {
        deleteEdge(selectedEdge.id);
      }

      if (e.key === 'Escape') {
        setSelectedNode(null);
        setSelectedEdge(null);
        setShowPreview(false);
        setShowValidation(false);
        setShowChatTest(false);
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 't') {
        e.preventDefault();
        setShowChatTest(true);
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
        setShowPreview(true);
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
        e.preventDefault();
        handleExport();
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setIsNodeSearchOpen(true);
      }

      if (isNodeSearchOpen && e.key === 'Enter' && foundNodeIds.length > 0) {
        e.preventDefault();
        if (e.shiftKey) {
          navigateToPreviousResult();
        } else {
          navigateToNextResult();
        }
      }

      if (isNodeSearchOpen && e.key === 'Escape') {
        e.preventDefault();
        closeNodeSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedNode,
    selectedEdge,
    deleteNode,
    deleteEdge,
    handleSave,
    handleExport,
    isNodeSearchOpen,
    foundNodeIds,
    navigateToNextResult,
    navigateToPreviousResult,
    closeNodeSearch,
  ]);

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node<NodeData>) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  const onConnect = useCallback(
    (params: Parameters<typeof addEdge>[0]) => {
      setEdges((eds) => addEdge({ ...params, type: 'smoothstep' }, eds));
    },
    [setEdges]
  );

  const updateNodeData = useCallback(
    (nodeId: string, newData: Partial<NodeData>) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId
            ? { ...node, data: { ...node.data, ...newData } }
            : node
        )
      );
      if (selectedNode?.id === nodeId) {
        setSelectedNode({
          ...selectedNode,
          data: { ...selectedNode.data, ...newData },
        });
      }
    },
    [selectedNode, setNodes]
  );

  const updateEdge = useCallback(
    (edgeId: string, updates: {
      source?: string;
      target?: string;
      sourceHandle?: string | null;
      targetHandle?: string | null;
    }) => {
      setEdges((eds) => {
        const updated = eds.map((edge) =>
          edge.id === edgeId ? { ...edge, ...updates } : edge
        );
        if (selectedEdge?.id === edgeId) {
          const updatedEdge = updated.find((e) => e.id === edgeId);
          if (updatedEdge) {
            setSelectedEdge(updatedEdge);
          }
        }
        return updated;
      });
    },
    [selectedEdge, setEdges]
  );

  const addNode = useCallback(
    (type: string, label: string, position?: { x: number; y: number }) => {
      const baseData: NodeData = { label };
      
      if (type === 'condition') {
        baseData.ifConditions = [];
        baseData.elseCondition = true;
      }
      
      const nodePosition = snapToGrid(
        position
          ? position
          : selectedNode
              ? {
                  x: (selectedNode.positionAbsolute?.x ?? selectedNode.position.x) + NODE_HORIZONTAL_SPACING,
                  y: selectedNode.positionAbsolute?.y ?? selectedNode.position.y,
                }
              : nodes.length > 0
                ? {
                    x: nodes.reduce((sum, node) => sum + (node.position.x ?? 0), 0) / nodes.length,
                    y:
                      Math.max(
                        ...nodes.map((node) => (node.position.y ?? 0)),
                      ) + NODE_VERTICAL_SPACING,
                  }
                : DEFAULT_CANVAS_START,
      );
      
      const newNode: Node<NodeData> = {
        id: `${type}-${Date.now()}`,
        type,
        position: nodePosition,
        data: baseData,
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNode(newNode);
    },
    [setNodes, selectedNode, nodes, setSelectedNode]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent, position: { x: number; y: number }) => {
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      const block = availableBlocks.find((b) => b.type === type);
      if (block) {
        addNode(block.type, block.label, position);
      }
    },
    [addNode]
  );

  const handleValidate = useCallback(() => {
    const result = validateFlow(nodes, edges);
    setValidationResult(result);
    setShowValidation(true);
  }, [nodes, edges]);

  /**
   * Organiza os nós de forma inteligente baseado nas conexões.
   */
  const handleOrganizeNodes = useCallback(() => {
    const organizedNodes = organizeNodesIntelligently(nodes, edges);
    setNodes(organizedNodes);
  }, [nodes, edges, setNodes]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        const imported = importFlow(content);
        if (imported) {
          if (
            confirm(
              'Importar este fluxo substituirá o fluxo atual. Deseja continuar?'
            )
          ) {
            setNodes(imported.nodes);
            // Garante que todas as edges importadas tenham o tipo smoothstep
            setEdges(imported.edges.map((edge) => ({ ...edge, type: edge.type || 'smoothstep' })));
            setSelectedNode(null);
            setSelectedEdge(null);
          }
        } else {
          alert('Arquivo inválido. Por favor, selecione um arquivo JSON válido.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [setNodes, setEdges]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-500">Carregando construtor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <AppSidebar />

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Importar fluxo"
      />

      <header className="lg:ml-64 bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(`/app/projects/${projectId}`)}
                className="text-gray-400 hover:text-gray-600"
                aria-label="Voltar para projetos"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-900">
                  Construtor de Fluxo
                </h1>
                <p className="text-sm text-gray-600">{projectName}</p>
              </div>
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isNodeSearchOpen ? 'max-w-md opacity-100' : 'max-w-0 opacity-0'
                }`}
              >
                <div className="relative flex items-center">
                  <input
                    ref={nodeSearchInputRef}
                    type="text"
                    value={nodeSearchTerm}
                    onChange={(e) => setNodeSearchTerm(e.target.value)}
                    placeholder="Buscar blocos no fluxo..."
                    className="w-full px-3 py-2 pl-9 pr-20 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                  {foundNodeIds.length > 0 && (
                    <div className="absolute right-2 flex items-center space-x-1">
                      <span className="text-xs text-gray-500">
                        {currentResultIndex + 1}/{foundNodeIds.length}
                      </span>
                      <button
                        onClick={navigateToPreviousResult}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                        aria-label="Resultado anterior"
                        title="Anterior (Shift+Enter)"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <button
                        onClick={navigateToNextResult}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                        aria-label="Próximo resultado"
                        title="Próximo (Enter)"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  )}
                  {nodeSearchTerm && (
                    <button
                      onClick={closeNodeSearch}
                      className="absolute right-12 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Fechar busca"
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
              {!isNodeSearchOpen && (
                <div className="relative group">
                  <button
                    onClick={() => setIsNodeSearchOpen(true)}
                    className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    title="Buscar blocos no fluxo (Ctrl+F)"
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
                  <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    Buscar blocos
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <div className="relative group">
                <button
                  onClick={handleValidate}
                  className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Validar fluxo (Ctrl+V)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Validar
                </div>
              </div>
              <div className="relative group">
                <button
                  onClick={handleOrganizeNodes}
                  className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Organizar nós automaticamente"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Organizar Nodes
                </div>
              </div>
              <div className="relative group">
                <button
                  onClick={() => setShowPreview(true)}
                  className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Preview (Ctrl+P)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Preview
                </div>
              </div>
              <div className="relative group">
                <button
                  onClick={() => setShowChatTest(true)}
                  className="p-2 text-white bg-green-600 border border-green-700 rounded-lg hover:bg-green-700 transition-colors"
                  title="Testar Chat (Ctrl+T)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Testar Chat
                </div>
              </div>
              <div className="relative group">
                <button
                  onClick={handleExport}
                  className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Exportar (Ctrl+E)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Exportar
                </div>
              </div>
              <div className="relative group">
                <button
                  onClick={handleImport}
                  className="p-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  title="Importar template"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Importar
                </div>
              </div>

              <div className="relative group">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`p-2 text-sm font-medium text-white rounded-lg transition-colors ${
                    saveStatus === 'saved'
                      ? 'bg-green-600'
                      : saveStatus === 'error'
                        ? 'bg-red-600'
                        : 'bg-blue-600 hover:bg-blue-700'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                  title="Salvar (Ctrl+S)"
                >
                  {saveStatus === 'saving' ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : saveStatus === 'saved' ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : saveStatus === 'error' ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                    </svg>
                  )}
                </button>
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium text-white bg-gray-900 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {saveStatus === 'saving'
                    ? 'Salvando...'
                    : saveStatus === 'saved'
                      ? 'Salvo!'
                      : saveStatus === 'error'
                        ? 'Erro'
                        : 'Salvar'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 lg:ml-64 flex">
        <BlocksSidebar onAddNode={addNode} />

        <FlowCanvas
          nodes={nodes}
          edges={edges}
          highlightedNodeId={highlightedNodeId}
          highlightedNodeIds={foundNodeIds}
          selectedEdge={selectedEdge}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
          onPaneClick={onPaneClick}
          onDrop={handleDrop}
        />

        {selectedNode && (
          <NodePropertiesPanel
            node={selectedNode}
            onUpdate={updateNodeData}
            onDelete={deleteNode}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {selectedEdge && (
          <EdgePropertiesPanel
            edge={selectedEdge}
            nodes={nodes}
            onUpdate={updateEdge}
            onDelete={deleteEdge}
            onClose={() => setSelectedEdge(null)}
          />
        )}
      </div>

      {showPreview && (
        <FlowPreview nodes={nodes} edges={edges} onClose={() => setShowPreview(false)} />
      )}

      {showChatTest && (
        <ChatTester
          nodes={nodes}
          edges={edges}
          onClose={() => {
            setShowChatTest(false);
            setHighlightedNodeId(null);
          }}
          onNodeHighlight={setHighlightedNodeId}
        />
      )}

      {showValidation && validationResult && (
        <ValidationModal
          result={validationResult}
          onClose={() => setShowValidation(false)}
        />
      )}
    </div>
  );
}
