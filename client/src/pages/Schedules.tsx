import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, CheckCircle, XCircle, Trash2, Send, Upload, X, FileIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface ScheduledMessage {
  id: string;
  cliente: string;
  telefone: string;
  valor: number;
  mensagem: string;
  dataAgendada: Date;
  status: "pendente" | "enviado" | "falhou";
  tentativas: number;
  attachments?: File[];
}

const MOCK_SCHEDULES: ScheduledMessage[] = [
  {
    id: "1",
    cliente: "João Silva",
    telefone: "(11) 98765-4321",
    valor: 1500,
    mensagem: "Cobrança de R$ 1.500,00 vencida",
    dataAgendada: new Date(Date.now() + 1000 * 60 * 60 * 2),
    status: "pendente",
    tentativas: 0,
    attachments: [],
  },
  {
    id: "2",
    cliente: "Maria Santos",
    telefone: "(21) 99876-5432",
    valor: 2300,
    mensagem: "Aviso de vencimento em 3 dias",
    dataAgendada: new Date(Date.now() + 1000 * 60 * 60 * 24),
    status: "pendente",
    tentativas: 0,
    attachments: [],
  },
];

export default function Schedules() {
  const [schedules, setSchedules] = useState<ScheduledMessage[]>(MOCK_SCHEDULES);
  const [filterStatus, setFilterStatus] = useState<"todos" | "pendente" | "enviado" | "falhou">("todos");
  const [isOpen, setIsOpen] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    cliente: "",
    telefone: "",
    valor: "",
    mensagem: "",
    data: "",
    hora: "",
  });

  const handleAddFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments([...attachments, ...files]);
    toast.success(`${files.length} arquivo(s) adicionado(s)`);
  };

  const handleRemoveFile = (index: number) => {
    const newAttachments = attachments.filter((_, i) => i !== index);
    setAttachments(newAttachments);
    toast.success("Arquivo removido");
  };

  const handleCreate = () => {
    if (!formData.cliente || !formData.telefone || !formData.mensagem || !formData.data || !formData.hora) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const [ano, mes, dia] = formData.data.split("-");
    const [horas, minutos] = formData.hora.split(":");
    const dataAgendada = new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia), parseInt(horas), parseInt(minutos));

    const newSchedule: ScheduledMessage = {
      id: Date.now().toString(),
      cliente: formData.cliente,
      telefone: formData.telefone,
      valor: parseFloat(formData.valor) || 0,
      mensagem: formData.mensagem,
      dataAgendada,
      status: "pendente",
      tentativas: 0,
      attachments,
    };

    setSchedules([...schedules, newSchedule]);
    toast.success("Agendamento criado com sucesso!");
    setIsOpen(false);
    setFormData({ cliente: "", telefone: "", valor: "", mensagem: "", data: "", hora: "" });
    setAttachments([]);
  };

  const handleSendNow = (schedule: ScheduledMessage) => {
    const phone = schedule.telefone.replace(/\D/g, "");
    const message = encodeURIComponent(schedule.mensagem);
    window.open(`https://wa.me/55${phone}?text=${message}`, "_blank");
    toast.success("Redirecionado para WhatsApp!");
  };

  const handleCancel = (id: string) => {
    setSchedules(schedules.filter((s) => s.id !== id));
    toast.success("Agendamento cancelado!");
  };

  const handleRetry = (id: string) => {
    setSchedules(
      schedules.map((s) =>
        s.id === id ? { ...s, status: "pendente" as const, tentativas: s.tentativas + 1 } : s
      )
    );
    toast.success("Tentativa de reenvio agendada!");
  };

  const filteredSchedules = schedules.filter((s) => filterStatus === "todos" || s.status === filterStatus);

  const statusColors = {
    pendente: "bg-yellow-900/50 text-yellow-300",
    enviado: "bg-green-900/50 text-green-300",
    falhou: "bg-red-900/50 text-red-300",
  };

  const statusIcons = {
    pendente: <Clock className="h-5 w-5" />,
    enviado: <CheckCircle className="h-5 w-5" />,
    falhou: <XCircle className="h-5 w-5" />,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-white">Agendamentos</h1>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <Button
              onClick={() => setIsOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 flex items-center gap-2"
            >
              <Plus className="h-5 w-5" /> Novo Agendamento
            </Button>
          </Dialog>
        </div>

        {isOpen && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Novo Agendamento</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 max-h-96 overflow-y-auto">
                <div>
                  <Label className="text-gray-300 font-bold">Cliente</Label>
                  <Input
                    value={formData.cliente}
                    onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                    placeholder="Nome do cliente"
                    className="bg-gray-700 border-gray-600 text-white mt-2"
                  />
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Telefone WhatsApp</Label>
                  <Input
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    placeholder="(11) 98765-4321"
                    className="bg-gray-700 border-gray-600 text-white mt-2"
                  />
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Valor (R$)</Label>
                  <Input
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    placeholder="1500.00"
                    type="number"
                    className="bg-gray-700 border-gray-600 text-white mt-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-300 font-bold">Data</Label>
                    <Input
                      value={formData.data}
                      onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                      type="date"
                      className="bg-gray-700 border-gray-600 text-white mt-2"
                    />
                  </div>
                  <div>
                    <Label className="text-gray-300 font-bold">Hora</Label>
                    <Input
                      value={formData.hora}
                      onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                      type="time"
                      className="bg-gray-700 border-gray-600 text-white mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Mensagem</Label>
                  <Textarea
                    value={formData.mensagem}
                    onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                    placeholder="Digite a mensagem a ser enviada"
                    className="bg-gray-700 border-gray-600 text-white mt-2 min-h-24"
                  />
                </div>

                <div>
                  <Label className="text-gray-300 font-bold">Anexar Arquivos</Label>
                  <div className="mt-2">
                    <label className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Upload className="h-5 w-5" />
                        <span>Clique para adicionar arquivos</span>
                      </div>
                      <input
                        type="file"
                        multiple
                        onChange={handleAddFile}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {attachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-gray-300 font-bold">Arquivos adicionados:</p>
                      {attachments.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-700 p-3 rounded border border-gray-600"
                        >
                          <div className="flex items-center gap-2">
                            <FileIcon className="h-4 w-4 text-blue-400" />
                            <span className="text-sm text-gray-300">{file.name}</span>
                            <span className="text-xs text-gray-400">({(file.size / 1024).toFixed(2)} KB)</span>
                          </div>
                          <Button
                            onClick={() => handleRemoveFile(index)}
                            className="bg-red-600 hover:bg-red-700 text-white p-1 h-auto"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleCreate}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3"
                  >
                    Agendar Mensagem
                  </Button>
                  <Button
                    onClick={() => {
                      setIsOpen(false);
                      setFormData({ cliente: "", telefone: "", valor: "", mensagem: "", data: "", hora: "" });
                      setAttachments([]);
                    }}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        <div className="flex gap-2 mb-6">
          {["todos", "pendente", "enviado", "falhou"].map((status) => (
            <Button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={`${
                filterStatus === status
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 hover:bg-gray-600 text-gray-300"
              } font-bold py-2 px-4`}
            >
              {status === "todos"
                ? "Todos"
                : status === "pendente"
                ? "Pendentes"
                : status === "enviado"
                ? "Enviados"
                : "Falhados"}
            </Button>
          ))}
        </div>

        <div className="grid gap-4">
          {filteredSchedules.map((schedule) => (
            <Card key={schedule.id} className="bg-gray-800 border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-white">{schedule.cliente}</CardTitle>
                    <p className="text-gray-400 text-sm mt-1">
                      📱 {schedule.telefone} | 💰 R$ {schedule.valor.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={statusColors[schedule.status]}>
                      <span className="mr-2">{statusIcons[schedule.status]}</span>
                      {schedule.status === "pendente"
                        ? "Pendente"
                        : schedule.status === "enviado"
                        ? "Enviado"
                        : "Falhou"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">{schedule.mensagem}</p>

                {schedule.attachments && schedule.attachments.length > 0 && (
                  <div className="mb-4 p-3 bg-gray-700 rounded border border-gray-600">
                    <p className="text-gray-300 font-bold text-sm mb-2">
                      📎 {schedule.attachments.length} arquivo(s) anexado(s)
                    </p>
                    <div className="space-y-1">
                      {schedule.attachments.map((file, index) => (
                        <p key={index} className="text-gray-400 text-sm">
                          • {file.name}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-gray-400 text-sm mb-4">
                  📅 {schedule.dataAgendada.toLocaleDateString("pt-BR")} às{" "}
                  {schedule.dataAgendada.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  {schedule.tentativas > 0 && ` | Tentativas: ${schedule.tentativas}`}
                </p>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleSendNow(schedule)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2"
                  >
                    <Send className="h-4 w-4 mr-2" /> Enviar Agora
                  </Button>
                  {schedule.status === "falhou" && (
                    <Button
                      onClick={() => handleRetry(schedule.id)}
                      className="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2"
                    >
                      Tentar Novamente
                    </Button>
                  )}
                  {schedule.status === "pendente" && (
                    <Button
                      onClick={() => handleCancel(schedule.id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2"
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Cancelar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredSchedules.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Nenhum agendamento encontrado</p>
          </div>
        )}
      </div>
    </div>
  );
}
