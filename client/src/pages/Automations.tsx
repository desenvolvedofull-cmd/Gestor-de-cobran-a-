import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, MoreVertical, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

export default function Automations() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filterTrigger, setFilterTrigger] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterMessageType, setFilterMessageType] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    triggerType: "days_before_due" as const,
    triggerDays: 7,
    messageTemplateId: 1,
    messageType: "whatsapp" as const,
    isActive: true,
    applyToAllCustomers: true,
    maxRetries: 3,
  });

  const { data: rules, isLoading, refetch } = trpc.automations.list.useQuery();
  const { data: templates } = trpc.messageTemplates.list.useQuery();
  const createMutation = trpc.automations.create.useMutation();
  const updateMutation = trpc.automations.update.useMutation();
  const deleteMutation = trpc.automations.delete.useMutation();

  const triggerTypeLabels = {
    days_before_due: "Dias antes do vencimento",
    days_after_due: "Dias após atraso",
    on_payment: "Após pagamento",
    on_customer_created: "Novo cliente criado",
    on_debt_created: "Nova dívida criada",
    custom_date: "Data customizada",
  };

  const messageTypeLabels = {
    whatsapp: "WhatsApp",
    email: "Email",
    both: "Ambos",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          ...formData,
        });
        toast.success("Regra atualizada com sucesso");
      } else {
        await createMutation.mutateAsync(formData);
        toast.success("Regra criada com sucesso");
      }

      setIsOpen(false);
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        triggerType: "days_before_due",
        triggerDays: 7,
        messageTemplateId: 1,
        messageType: "whatsapp",
        isActive: true,
        applyToAllCustomers: true,
        maxRetries: 3,
      });
      refetch();
    } catch (error) {
      toast.error("Erro ao salvar regra");
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Tem certeza que deseja deletar esta regra?")) {
      try {
        await deleteMutation.mutateAsync({ id });
        toast.success("Regra deletada com sucesso");
        refetch();
      } catch (error) {
        toast.error("Erro ao deletar regra");
        console.error(error);
      }
    }
  };

  const handleEdit = (rule: any) => {
    setFormData({
      name: rule.name,
      description: rule.description || "",
      triggerType: rule.triggerType,
      triggerDays: rule.triggerDays || 7,
      messageTemplateId: rule.messageTemplateId,
      messageType: rule.messageType,
      isActive: rule.isActive,
      applyToAllCustomers: rule.applyToAllCustomers,
      maxRetries: rule.maxRetries,
    });
    setEditingId(rule.id);
    setIsOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Automações Recorrentes</h1>
          <p className="text-muted-foreground mt-2">
            Crie regras para automatizar o envio de mensagens de cobrança
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingId(null);
              setFormData({
                name: "",
                description: "",
                triggerType: "days_before_due",
                triggerDays: 7,
                messageTemplateId: 1,
                messageType: "whatsapp",
                isActive: true,
                applyToAllCustomers: true,
                maxRetries: 3,
              });
            }}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Regra
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Regra" : "Nova Regra de Automação"}</DialogTitle>
              <DialogDescription>
                Configure os parâmetros para automatizar o envio de mensagens
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Regra *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Lembrete 7 dias antes"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="triggerType">Tipo de Gatilho *</Label>
                  <Select value={formData.triggerType} onValueChange={(value: any) => setFormData({ ...formData, triggerType: value })}>
                    <SelectTrigger id="triggerType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(triggerTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descrição opcional da regra"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="triggerDays">Dias (se aplicável)</Label>
                  <Input
                    id="triggerDays"
                    type="number"
                    value={formData.triggerDays}
                    onChange={(e) => setFormData({ ...formData, triggerDays: parseInt(e.target.value) })}
                    min="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="messageType">Tipo de Mensagem *</Label>
                  <Select value={formData.messageType} onValueChange={(value: any) => setFormData({ ...formData, messageType: value })}>
                    <SelectTrigger id="messageType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(messageTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="template">Template de Mensagem *</Label>
                  <Select value={formData.messageTemplateId.toString()} onValueChange={(value) => setFormData({ ...formData, messageTemplateId: parseInt(value) })}>
                    <SelectTrigger id="template">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {templates?.map((template: any) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxRetries">Máximo de Tentativas</Label>
                  <Input
                    id="maxRetries"
                    type="number"
                    value={formData.maxRetries}
                    onChange={(e) => setFormData({ ...formData, maxRetries: parseInt(e.target.value) })}
                    min="1"
                    max="10"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="applyToAll"
                    checked={formData.applyToAllCustomers}
                    onCheckedChange={(checked) => setFormData({ ...formData, applyToAllCustomers: checked as boolean })}
                  />
                  <Label htmlFor="applyToAll" className="font-normal cursor-pointer">
                    Aplicar a todos os clientes
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked as boolean })}
                  />
                  <Label htmlFor="isActive" className="font-normal cursor-pointer">
                    Regra ativa
                  </Label>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? "Atualizar" : "Criar"} Regra
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros Avançados */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filtros Avançados</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Buscar por Nome</Label>
              <Input
                id="search"
                placeholder="Digite o nome da regra..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterStatus">Status</Label>
              <Select value={filterStatus || "all"} onValueChange={(value) => setFilterStatus(value === "all" ? null : value)}>
                <SelectTrigger id="filterStatus">
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="active">Ativas</SelectItem>
                  <SelectItem value="inactive">Inativas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterTrigger">Tipo de Gatilho</Label>
              <Select value={filterTrigger || "all"} onValueChange={(value) => setFilterTrigger(value === "all" ? null : value)}>
                <SelectTrigger id="filterTrigger">
                  <SelectValue placeholder="Todos os gatilhos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os gatilhos</SelectItem>
                  <SelectItem value="days_before_due">Dias antes do vencimento</SelectItem>
                  <SelectItem value="days_after_due">Dias após atraso</SelectItem>
                  <SelectItem value="on_payment">Após pagamento</SelectItem>
                  <SelectItem value="on_customer_created">Novo cliente</SelectItem>
                  <SelectItem value="on_debt_created">Nova dívida</SelectItem>
                  <SelectItem value="custom_date">Data customizada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterMessageType">Tipo de Mensagem</Label>
              <Select value={filterMessageType || "all"} onValueChange={(value) => setFilterMessageType(value === "all" ? null : value)}>
                <SelectTrigger id="filterMessageType">
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="both">Ambos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="text-center py-8">Carregando regras...</div>
      ) : rules && rules.length > 0 ? (
        <div className="grid gap-4">
          {rules
            .filter((rule: any) => {
              // Filtro por nome
              if (searchTerm && !rule.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
              }
              // Filtro por status
              if (filterStatus === "active" && !rule.isActive) return false;
              if (filterStatus === "inactive" && rule.isActive) return false;
              // Filtro por tipo de gatilho
              if (filterTrigger && rule.triggerType !== filterTrigger) return false;
              // Filtro por tipo de mensagem
              if (filterMessageType && rule.messageType !== filterMessageType) return false;
              return true;
            })
            .map((rule: any) => (
            <Card key={rule.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                      <Badge variant={rule.isActive ? "default" : "secondary"}>
                        {rule.isActive ? "Ativa" : "Inativa"}
                      </Badge>
                    </div>
                    {rule.description && (
                      <CardDescription className="mt-1">{rule.description}</CardDescription>
                    )}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(rule)}>
                        <Edit2 className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(rule.id)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Deletar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Gatilho:</span>
                    <p className="font-medium">{triggerTypeLabels[rule.triggerType as keyof typeof triggerTypeLabels]}</p>
                  </div>
                  {rule.triggerDays && (
                    <div>
                      <span className="text-muted-foreground">Dias:</span>
                      <p className="font-medium">{rule.triggerDays}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">Tipo:</span>
                    <p className="font-medium">{messageTypeLabels[rule.messageType as keyof typeof messageTypeLabels]}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tentativas:</span>
                    <p className="font-medium">{rule.maxRetries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground mb-4">Nenhuma regra de automação criada ainda</p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Criar Primeira Regra
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
