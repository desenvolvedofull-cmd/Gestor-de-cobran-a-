import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Edit2, Plus } from "lucide-react";

type TemplateType = "first_notification" | "second_notification" | "expiration_warning" | "payment_confirmation" | "custom";

const templateTypeLabels: Record<TemplateType, string> = {
  first_notification: "Primeira Notificação",
  second_notification: "Segunda Notificação",
  expiration_warning: "Aviso de Vencimento",
  payment_confirmation: "Confirmação de Pagamento",
  custom: "Personalizado",
};

const templateTypeColors: Record<TemplateType, string> = {
  first_notification: "bg-blue-100 text-blue-800",
  second_notification: "bg-orange-100 text-orange-800",
  expiration_warning: "bg-red-100 text-red-800",
  payment_confirmation: "bg-green-100 text-green-800",
  custom: "bg-gray-100 text-gray-800",
};

export default function SMSTemplates() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    content: "",
    templateType: "custom" as TemplateType,
    variables: "",
  });

  const { data: templates, isLoading, refetch } = trpc.smsTemplates.getAll.useQuery();
  const createMutation = trpc.smsTemplates.create.useMutation();
  const updateMutation = trpc.smsTemplates.update.useMutation();
  const deleteMutation = trpc.smsTemplates.delete.useMutation();

  const handleSubmit = async () => {
    if (!formData.name || !formData.content) {
      toast.error("Nome e conteúdo são obrigatórios");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success("Template atualizado com sucesso");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Template criado com sucesso");
      }

      setFormData({
        name: "",
        description: "",
        content: "",
        templateType: "custom",
        variables: "",
      });
      setEditingId(null);
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error("Erro ao salvar template");
    }
  };

  const handleEdit = (template: any) => {
    setFormData({
      name: template.name,
      description: template.description || "",
      content: template.content,
      templateType: template.templateType,
      variables: template.variables || "",
    });
    setEditingId(template.id);
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja deletar este template?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Template deletado com sucesso");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar template");
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    setFormData({
      name: "",
      description: "",
      content: "",
      templateType: "custom",
      variables: "",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Templates de SMS</h1>
          <p className="text-gray-600 mt-2">Gerenciar templates reutilizáveis de mensagens SMS</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleClose()} className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Template" : "Novo Template de SMS"}</DialogTitle>
              <DialogDescription>
                Crie um template reutilizável para suas mensagens SMS
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nome do Template</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Primeira Cobrança"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Descrição</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição opcional"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Tipo de Template</label>
                <Select value={formData.templateType} onValueChange={(value) => setFormData({ ...formData, templateType: value as TemplateType })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(templateTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Conteúdo da Mensagem</label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Digite a mensagem SMS..."
                  rows={5}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Caracteres: {formData.content.length}/160
                </p>
              </div>

              <div>
                <label className="text-sm font-medium">Variáveis Disponíveis</label>
                <Input
                  value={formData.variables}
                  onChange={(e) => setFormData({ ...formData, variables: e.target.value })}
                  placeholder="Ex: {{cliente_nome}}, {{valor}}, {{data_vencimento}}"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Separe as variáveis por vírgula
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={handleClose}>
                  Cancelar
                </Button>
                <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? "Atualizar" : "Criar"} Template
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-8">Carregando templates...</div>
      ) : templates && templates.length > 0 ? (
        <div className="grid gap-4">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <Badge className={templateTypeColors[template.templateType as TemplateType]}>
                        {templateTypeLabels[template.templateType as TemplateType]}
                      </Badge>
                    </div>
                    {template.description && (
                      <CardDescription>{template.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(template)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(template.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-600">Mensagem:</p>
                  <p className="text-sm whitespace-pre-wrap bg-gray-50 p-3 rounded mt-1">
                    {template.content}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    Caracteres: {template.content.length}/160
                  </p>
                </div>

                {template.variables && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Variáveis:</p>
                    <p className="text-sm text-gray-600 mt-1">{template.variables}</p>
                  </div>
                )}

                <p className="text-xs text-gray-500">
                  Criado em: {new Date(template.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-600">Nenhum template criado ainda</p>
            <p className="text-sm text-gray-500 mt-2">
              Crie seu primeiro template para começar a usar mensagens reutilizáveis
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
