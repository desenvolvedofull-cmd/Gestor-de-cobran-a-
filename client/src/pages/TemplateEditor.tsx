import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Plus, Trash2, Eye, Code } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Variáveis disponíveis para templates
const AVAILABLE_VARIABLES = [
  { key: "cliente", label: "Nome do Cliente", dataType: "string" },
  { key: "valor", label: "Valor da Dívida", dataType: "currency" },
  { key: "data_vencimento", label: "Data de Vencimento", dataType: "date" },
  { key: "data_hoje", label: "Data de Hoje", dataType: "date" },
  { key: "dias_atraso", label: "Dias em Atraso", dataType: "number" },
  { key: "fatura", label: "Número da Fatura", dataType: "string" },
  { key: "descricao", label: "Descrição da Dívida", dataType: "string" },
  { key: "telefone", label: "Telefone do Cliente", dataType: "string" },
  { key: "email", label: "Email do Cliente", dataType: "string" },
];

export default function TemplateEditor() {
  const { user } = useAuth();
  const params = useParams();
  const [, navigate] = useLocation();
  const templateId = params?.id ? parseInt(params.id) : null;

  const [templateName, setTemplateName] = useState("");
  const [templateContent, setTemplateContent] = useState("");
  const [variables, setVariables] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<Record<string, any>>({
    cliente: "João Silva",
    valor: "1.500,00",
    data_vencimento: "15/11/2025",
    data_hoje: "09/11/2025",
    dias_atraso: "5",
    fatura: "#001",
    descricao: "Serviços de consultoria",
    telefone: "(21) 99876-5432",
    email: "joao@example.com",
  });

  // Buscar template se estiver editando
  const { data: template } = trpc.templates.getById.useQuery(
    { id: templateId! },
    { enabled: !!templateId && !!user }
  );

  // Buscar variáveis do template
  const { data: templateVars = [] } = trpc.templates.getVariables.useQuery(
    { templateId: templateId! },
    { enabled: !!templateId && !!user }
  );

  // Mutations
  const updateTemplateMutation = trpc.templates.update.useMutation();
  const createVariableMutation = trpc.templates.createVariable.useMutation();
  const deleteVariableMutation = trpc.templates.deleteVariable.useMutation();

  // Carregar dados do template
  useEffect(() => {
    if (template) {
      setTemplateName(template.name);
      setTemplateContent(template.content);
    }
  }, [template]);

  useEffect(() => {
    if (templateVars.length > 0) {
      setVariables(templateVars);
    }
  }, [templateVars]);

  // Renderizar preview com variáveis
  const renderPreview = () => {
    let preview = templateContent;
    Object.entries(previewData).forEach(([key, value]) => {
      preview = preview.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), String(value));
    });
    return preview;
  };

  // Adicionar variável
  const handleAddVariable = async (variableKey: string) => {
    const availableVar = AVAILABLE_VARIABLES.find((v) => v.key === variableKey);
    if (!availableVar) return;

    if (templateId) {
      try {
        await createVariableMutation.mutateAsync({
          messageTemplateId: templateId,
          variableName: availableVar.label,
          variableKey: availableVar.key,
          dataType: availableVar.dataType as any,
          isRequired: true,
        });
        toast.success(`Variável ${availableVar.label} adicionada`);
      } catch (error) {
        toast.error("Erro ao adicionar variável");
      }
    }
  };

  // Remover variável
  const handleRemoveVariable = async (variableId: number) => {
    try {
      await deleteVariableMutation.mutateAsync({ id: variableId });
      toast.success("Variável removida");
    } catch (error) {
      toast.error("Erro ao remover variável");
    }
  };

  // Salvar template
  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      toast.error("Nome do template é obrigatório");
      return;
    }
    if (!templateContent.trim()) {
      toast.error("Conteúdo do template é obrigatório");
      return;
    }

    if (templateId) {
      try {
        await updateTemplateMutation.mutateAsync({
          id: templateId,
          name: templateName,
          content: templateContent,
        });
        toast.success("Template atualizado com sucesso");
        navigate("/templates");
      } catch (error) {
        toast.error("Erro ao salvar template");
      }
    }
  };

  // Inserir variável no template
  const insertVariable = (variableKey: string) => {
    const cursorPos = (document.getElementById("templateContent") as HTMLTextAreaElement)?.selectionStart || 0;
    const newContent =
      templateContent.slice(0, cursorPos) +
      `{{${variableKey}}}` +
      templateContent.slice(cursorPos);
    setTemplateContent(newContent);
  };

  const variableBrackets = "{{";
  const variableBracketsClose = "}}";

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {templateId ? "Editar Template" : "Novo Template"}
            </h1>
            <p className="text-muted-foreground">
              Crie templates com variáveis dinâmicas para suas mensagens
            </p>
          </div>
          <Button onClick={handleSaveTemplate} disabled={updateTemplateMutation.isPending}>
            Salvar Template
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Editor */}
          <div className="lg:col-span-2 space-y-6">
            {/* Nome do Template */}
            <Card>
              <CardHeader>
                <CardTitle>Informações do Template</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="templateName">Nome do Template</Label>
                  <Input
                    id="templateName"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                    placeholder="Ex: Cobrança Inicial"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Editor de Conteúdo */}
            <Card>
              <CardHeader>
                <CardTitle>Conteúdo do Template</CardTitle>
                <CardDescription>
                  Use {variableBrackets}variável{variableBracketsClose} para inserir variáveis dinâmicas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  id="templateContent"
                  value={templateContent}
                  onChange={(e) => setTemplateContent(e.target.value)}
                  placeholder="Digite o conteúdo do seu template aqui..."
                  className="min-h-[300px] font-mono"
                />

                {/* Botões de Ação */}
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="gap-2">
                        <Eye className="w-4 h-4" />
                        Visualizar
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Visualização do Template</DialogTitle>
                        <DialogDescription>
                          Veja como o template ficará com dados reais
                        </DialogDescription>
                      </DialogHeader>
                      <div className="bg-muted p-4 rounded-lg whitespace-pre-wrap font-mono text-sm">
                        {renderPreview()}
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button variant="outline" className="gap-2">
                    <Code className="w-4 h-4" />
                    Ver Código
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Painel de Variáveis */}
          <div className="space-y-6">
            {/* Variáveis Disponíveis */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Variáveis Disponíveis</CardTitle>
                <CardDescription>Clique para inserir no template</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {AVAILABLE_VARIABLES.map((variable) => (
                  <button
                    key={variable.key}
                    onClick={() => insertVariable(variable.key)}
                    className="w-full text-left p-2 rounded-lg border border-border hover:bg-muted transition-colors text-sm"
                  >
                    <div className="font-medium text-foreground">{variable.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {variableBrackets}{variable.key}{variableBracketsClose}
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Variáveis Customizadas */}
            {templateId && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Variáveis Customizadas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {variables.length > 0 ? (
                    variables.map((variable) => (
                      <div
                        key={variable.id}
                        className="p-3 rounded-lg border border-border flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <div className="font-medium text-sm text-foreground">
                            {variable.variableName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {variableBrackets}{variable.variableKey}{variableBracketsClose}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            Tipo: {variable.dataType}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveVariable(variable.id)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Nenhuma variável customizada ainda
                    </p>
                  )}

                  {/* Adicionar Variável Customizada */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full gap-2">
                        <Plus className="w-4 h-4" />
                        Adicionar Variável
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Adicionar Variável Customizada</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label>Selecione uma variável</Label>
                          <Select onValueChange={handleAddVariable}>
                            <SelectTrigger>
                              <SelectValue placeholder="Escolha uma variável" />
                            </SelectTrigger>
                            <SelectContent>
                              {AVAILABLE_VARIABLES.filter(
                                (v) => !variables.some((vv) => vv.variableKey === v.key)
                              ).map((variable) => (
                                <SelectItem key={variable.key} value={variable.key}>
                                  {variable.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            )}

            {/* Preview de Dados */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Dados de Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(previewData).map(([key, value]) => (
                  <div key={key}>
                    <Label className="text-xs text-muted-foreground">{key}</Label>
                    <Input
                      value={String(value)}
                      onChange={(e) =>
                        setPreviewData({ ...previewData, [key]: e.target.value })
                      }
                      className="text-sm"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
