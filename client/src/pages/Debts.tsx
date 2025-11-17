import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Search, Send, MessageSquare, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useLocation } from "wouter";

const COOKIE_NAME = "session";

interface FormData {
  customerId: string;
  description: string;
  amount: string;
  dueDate: string;
  status: "open" | "negotiating" | "paid" | "overdue" | "cancelled";
  notes: string;
}

export default function Debts() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<any>(null);
  const [scheduleData, setScheduleData] = useState({
    scheduledFor: "",
    messageType: "whatsapp" as "whatsapp" | "email",
    body: "",
  });
  const [formData, setFormData] = useState<FormData>({
    customerId: "",
    description: "",
    amount: "",
    dueDate: "",
    status: "open",
    notes: "",
  });

  // Queries
  const { data: debts = [], isLoading, refetch: refetchDebts } = trpc.debts.list.useQuery();
  const { data: customers = [] } = trpc.customers.list.useQuery();

  // Mutations
  const createDebtMutation = trpc.debts.create.useMutation({
    onSuccess: () => {
      toast.success("Cobrança criada com sucesso!");
      setOpen(false);
      setFormData({ customerId: "", description: "", amount: "", dueDate: "", status: "open", notes: "" });
      refetchDebts();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar cobrança");
    },
  });

  const updateDebtMutation = trpc.debts.update.useMutation({
    onSuccess: () => {
      toast.success("Cobrança atualizada com sucesso!");
      setOpen(false);
      setEditingId(null);
      setFormData({ customerId: "", description: "", amount: "", dueDate: "", status: "open", notes: "" });
      refetchDebts();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar cobrança");
    },
  });

  const deleteDebtMutation = trpc.debts.delete.useMutation({
    onSuccess: () => {
      toast.success("Cobrança deletada com sucesso!");
      refetchDebts();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao deletar cobrança");
    },
  });

  const scheduleMessageMutation = trpc.scheduledMessages.schedule.useMutation({
    onSuccess: () => {
      toast.success("Mensagem agendada com sucesso!");
      setShowScheduleModal(false);
      setScheduleData({ scheduledFor: "", messageType: "whatsapp", body: "" });
      setSelectedDebt(null);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao agendar mensagem");
    },
  });

  const handleOpenModal = (debt?: any) => {
    if (debt) {
      setEditingId(debt.id);
      setFormData({
        customerId: debt.customerId.toString(),
        description: debt.description,
        amount: (debt.amount / 100).toString(),
        dueDate: debt.dueDate.split("T")[0],
        status: debt.status,
        notes: debt.notes || "",
      });
    } else {
      setEditingId(null);
      setFormData({ customerId: "", description: "", amount: "", dueDate: "", status: "open", notes: "" });
    }
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.customerId || !formData.description || !formData.amount || !formData.dueDate) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const amount = Math.round(parseFloat(formData.amount) * 100);
    const dueDate = new Date(formData.dueDate);

    if (editingId) {
      updateDebtMutation.mutate({
        id: editingId,
        description: formData.description,
        amount,
        dueDate,
        status: formData.status,
        notes: formData.notes || undefined,
      });
    } else {
      createDebtMutation.mutate({
        customerId: parseInt(formData.customerId),
        description: formData.description,
        amount,
        dueDate,
        notes: formData.notes || undefined,
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja deletar esta cobrança?")) {
      deleteDebtMutation.mutate({ id });
    }
  };

  const handleSendSMSNow = (debt: any) => {
    const message = `Olá ${debt.customer?.name || "cliente"}, você possui uma dívida de R$ ${(debt.amount / 100).toFixed(2)} vencida em ${new Date(debt.dueDate).toLocaleDateString("pt-BR")}. Por favor, regularize sua situação.`;
    let phoneNumber = debt.customer?.whatsappPhone;
    
    if (!phoneNumber) {
      toast.error("Número de telefone não configurado para este cliente");
      return;
    }

    let cleanPhone = phoneNumber.replace(/\D/g, "");
    
    if (!cleanPhone.startsWith("55")) {
      cleanPhone = "55" + cleanPhone;
    }
    
    if (cleanPhone.length < 12 || cleanPhone.length > 13) {
      toast.error("Número de telefone inválido. Verifique o formato.");
      return;
    }

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
    
    try {
      window.open(whatsappUrl, "_blank");
      toast.success("Abrindo WhatsApp...");
    } catch (error) {
      toast.error("Erro ao abrir WhatsApp. Verifique o número de telefone.");
    }
  };

  const handleScheduleMessage = (debt: any) => {
    setSelectedDebt(debt);
    setShowScheduleModal(true);
    setScheduleData({
      scheduledFor: "",
      messageType: "whatsapp",
      body: `Olá ${debt.customer?.name || "cliente"}, você possui uma dívida de R$ ${(debt.amount / 100).toFixed(2)} vencida em ${new Date(debt.dueDate).toLocaleDateString("pt-BR")}. Por favor, regularize sua situação.`,
    });
  };

  const handleSubmitSchedule = () => {
    if (!scheduleData.scheduledFor || !scheduleData.body) {
      toast.error("Preencha todos os campos");
      return;
    }

    let scheduledDate: Date;
    const dateStr = scheduleData.scheduledFor as string;
    
    if (dateStr.includes(",")) {
      const parts = dateStr.split(",");
      const datePart = parts[0].trim();
      const timePart = parts[1].trim();
      const [day, month, year] = datePart.split("/").map(Number);
      const [hour, minute] = timePart.split(":").map(Number);
      
      scheduledDate = new Date(year, month - 1, day, hour, minute);
    } else {
      scheduledDate = new Date(dateStr);
    }

    if (isNaN(scheduledDate.getTime())) {
      toast.error("Data inválida. Use: DD/MM/YYYY, HH:MM");
      return;
    }

    // Obter o número de telefone do cliente
    const customer = customers.find(c => c.id === selectedDebt.customerId);
    if (!customer || !customer.phoneNumber) {
      toast.error("Cliente não possui número de telefone cadastrado");
      return;
    }

    scheduleMessageMutation.mutate({
      debtId: selectedDebt.id,
      customerId: selectedDebt.customerId,
      phoneNumber: customer.phoneNumber,
      messageType: scheduleData.messageType,
      body: scheduleData.body,
      scheduledFor: scheduledDate,
    });
  };

  const filteredDebts = debts.filter((debt) => {
    const matchesSearch =
      debt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      debt.customer?.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === "todos" || debt.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: "bg-blue-600",
      negotiating: "bg-yellow-600",
      paid: "bg-green-600",
      overdue: "bg-red-600",
      cancelled: "bg-gray-600",
    };
    return colors[status] || "bg-gray-600";
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      open: "Aberto",
      negotiating: "Negociando",
      paid: "Pago",
      overdue: "Atrasado",
      cancelled: "Cancelado",
    };
    return labels[status] || status;
  };

  const isOverdue = (date: Date) => new Date() > date;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando cobranças...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Cobranças</h1>
          <p className="text-gray-400 mt-2">Gerencie todas as dívidas e cobranças</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Nova Cobrança
        </Button>
      </div>

      {/* Modal de Nova/Editar Cobrança */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl font-bold">
              {editingId ? "Editar Cobrança" : "Nova Cobrança"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300 mb-2 block font-bold">Cliente *</Label>
                <Select value={formData.customerId} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id.toString()}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-300 mb-2 block font-bold">Valor (R$) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  className="bg-gray-700 border-gray-600 text-white placeholder-gray-500"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-300 mb-2 block font-bold">Descrição *</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Ex: Fatura #001"
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300 mb-2 block font-bold">Data de Vencimento *</Label>
                <Input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label className="text-gray-300 mb-2 block font-bold">Status</Label>
                <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    <SelectItem value="open">Aberto</SelectItem>
                    <SelectItem value="negotiating">Negociando</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                    <SelectItem value="overdue">Atrasado</SelectItem>
                    <SelectItem value="cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-gray-300 mb-2 block font-bold">Notas</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Adicione notas sobre esta cobrança"
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500 min-h-20"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSubmit} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3">
                {editingId ? "Atualizar" : "Criar"} Cobrança
              </Button>
              <Button onClick={() => setOpen(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3">
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de Agendar Mensagem */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl font-bold">Agendar Mensagem</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 bg-gray-700 rounded border border-gray-600">
              <p className="text-gray-300 text-sm">
                <span className="font-bold">Cliente:</span> {selectedDebt?.customer?.name}
              </p>
              <p className="text-gray-300 text-sm">
                <span className="font-bold">Valor:</span> R$ {selectedDebt ? (selectedDebt.amount / 100).toFixed(2) : "0.00"}
              </p>
              <p className="text-gray-300 text-sm">
                <span className="font-bold">Vencimento:</span> {selectedDebt ? new Date(selectedDebt.dueDate).toLocaleDateString("pt-BR") : ""}
              </p>
            </div>

            <div>
              <Label className="text-gray-300 mb-2 block font-bold">Data e Hora * (ex: 12/11/2025, 14:30)</Label>
              <Input
                type="text"
                placeholder="DD/MM/YYYY, HH:MM"
                value={scheduleData.scheduledFor}
                onChange={(e) => setScheduleData({ ...scheduleData, scheduledFor: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>

            <div>
              <Label className="text-gray-300 mb-2 block font-bold">Tipo de Mensagem</Label>
              <Select value={scheduleData.messageType} onValueChange={(value: any) => setScheduleData({ ...scheduleData, messageType: value })}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-300 mb-2 block font-bold">Mensagem *</Label>
              <Textarea
                value={scheduleData.body}
                onChange={(e) => setScheduleData({ ...scheduleData, body: e.target.value })}
                placeholder="Digite a mensagem"
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500 min-h-32"
              />
            </div>

            <div className="flex gap-2 flex-col">
              <Button
                onClick={handleSubmitSchedule}
                disabled={scheduleMessageMutation.isPending}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3"
              >
                <Calendar className="h-4 w-4 mr-2" />
                {scheduleMessageMutation.isPending ? "Agendando..." : "Agendar Mensagem"}
              </Button>
              <Button onClick={() => setShowScheduleModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3">
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {["todos", "open", "negotiating", "paid", "overdue", "cancelled"].map((status) => (
          <Button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`${
              filterStatus === status ? "bg-blue-600 text-white" : "bg-gray-700 hover:bg-gray-600 text-gray-300"
            } font-bold py-2 px-4`}
          >
            {status === "todos"
              ? "Todas"
              : status === "open"
              ? "Abertos"
              : status === "negotiating"
              ? "Negociando"
              : status === "paid"
              ? "Pagos"
              : status === "overdue"
              ? "Atrasados"
              : "Cancelados"}
          </Button>
        ))}
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar por cliente ou descrição..."
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-500 pl-10"
        />
      </div>

      {/* Cards de Cobranças */}
      <div className="grid gap-4">
        {filteredDebts.map((debt) => (
          <Card key={debt.id} className="bg-gray-800 border-gray-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <CardTitle className="text-white text-lg">{debt.customer?.name || "Cliente"}</CardTitle>
                  <p className="text-gray-400 text-sm mt-1">
                    📱 {debt.customer?.whatsappPhone} | 💰 R$ {(debt.amount / 100).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(debt.status)}>{getStatusLabel(debt.status)}</Badge>
                  {isOverdue(new Date(debt.dueDate)) && debt.status !== "paid" && (
                    <span className="text-red-400 text-xs font-bold">⚠️ ATRASADO</span>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-2">{debt.description}</p>
              <p className="text-gray-400 text-sm mb-4">
                📅 Vencimento: {new Date(debt.dueDate).toLocaleDateString("pt-BR")}
              </p>
              {debt.notes && <p className="text-gray-400 text-sm mb-4">📝 {debt.notes}</p>}

              <div className="flex gap-2 flex-wrap">
                <Button
                  onClick={() => handleScheduleMessage(debt)}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Agendar Mensagem
                </Button>
                <Button
                  onClick={() => handleSendSMSNow(debt)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Enviar SMS Agora
                </Button>
                <Button
                  onClick={() => handleOpenModal(debt)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2"
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Editar
                </Button>
                <Button
                  onClick={() => handleDelete(debt.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Deletar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDebts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">Nenhuma cobrança encontrada</p>
        </div>
      )}
    </div>
  );
}
