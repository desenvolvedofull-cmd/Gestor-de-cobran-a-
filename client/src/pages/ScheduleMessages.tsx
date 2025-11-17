import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, Plus, Trash2, Edit2 } from "lucide-react";
import { useState } from "react";

/**
 * Página de Agendamento de Mensagens WhatsApp
 * Permite agendar mensagens para serem enviadas em horários específicos
 */
export default function ScheduleMessages() {
  const [scheduledMessages, setScheduledMessages] = useState([
    {
      id: 1,
      recipient: "João Silva",
      message: "Olá! Gostaria de confirmar seu pedido?",
      scheduledTime: "2025-11-14 10:00",
      status: "agendado",
    },
    {
      id: 2,
      recipient: "Maria Santos",
      message: "Sua compra foi confirmada!",
      scheduledTime: "2025-11-14 14:30",
      status: "agendado",
    },
    {
      id: 3,
      recipient: "Pedro Costa",
      message: "Aviso de entrega do seu pedido",
      scheduledTime: "2025-11-15 09:00",
      status: "enviado",
    },
  ]);

  const [newMessage, setNewMessage] = useState({
    recipient: "",
    message: "",
    scheduledTime: "",
  });

  const handleAddMessage = () => {
    if (newMessage.recipient && newMessage.message && newMessage.scheduledTime) {
      setScheduledMessages([
        ...scheduledMessages,
        {
          id: Math.max(...scheduledMessages.map((m) => m.id), 0) + 1,
          ...newMessage,
          status: "agendado",
        },
      ]);
      setNewMessage({ recipient: "", message: "", scheduledTime: "" });
    }
  };

  const handleDeleteMessage = (id: number) => {
    setScheduledMessages(scheduledMessages.filter((m) => m.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "agendado":
        return "bg-blue-500/10 text-blue-400";
      case "enviado":
        return "bg-green-500/10 text-green-400";
      case "erro":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "agendado":
        return "Agendado";
      case "enviado":
        return "Enviado";
      case "erro":
        return "Erro";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Agendar Mensagens WhatsApp</h1>
        <p className="text-gray-400 mt-1">Agende mensagens para serem enviadas automaticamente</p>
      </div>

      {/* Formulário de Agendamento */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Agendar Nova Mensagem
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Destinatário</label>
              <Input
                placeholder="Nome ou número do cliente"
                value={newMessage.recipient}
                onChange={(e) => setNewMessage({ ...newMessage, recipient: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Data e Hora</label>
              <Input
                type="datetime-local"
                value={newMessage.scheduledTime}
                onChange={(e) => setNewMessage({ ...newMessage, scheduledTime: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Mensagem</label>
            <textarea
              placeholder="Digite sua mensagem aqui..."
              value={newMessage.message}
              onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
              className="w-full bg-gray-700 border border-gray-600 text-white placeholder-gray-500 rounded-md p-3 h-24 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {newMessage.message.length}/160 caracteres
            </p>
          </div>

          <Button onClick={handleAddMessage} className="w-full bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Agendar Mensagem
          </Button>
        </CardContent>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Agendado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {scheduledMessages.filter((m) => m.status === "agendado").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-400">Enviado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              {scheduledMessages.filter((m) => m.status === "enviado").length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-400">Erro</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">
              {scheduledMessages.filter((m) => m.status === "erro").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Mensagens Agendadas */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Mensagens Agendadas
          </CardTitle>
          <CardDescription className="text-gray-400">
            {scheduledMessages.length} mensagens no total
          </CardDescription>
        </CardHeader>
        <CardContent>
          {scheduledMessages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Nenhuma mensagem agendada.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {scheduledMessages.map((msg) => (
                <div key={msg.id} className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <p className="text-white font-medium">{msg.recipient}</p>
                    <p className="text-sm text-gray-300 mt-1">{msg.message}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {msg.scheduledTime}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(msg.status)}`}>
                        {getStatusLabel(msg.status)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-600">
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-600 text-red-400 hover:bg-red-600"
                      onClick={() => handleDeleteMessage(msg.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
