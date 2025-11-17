import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail, Phone, Download, Filter } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CommunicationLog {
  id: number;
  type: "whatsapp" | "email" | "sms";
  status: "pending" | "sent" | "failed" | "delivered" | "bounced";
  message: string;
  recipient: string;
  sentAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
}

export default function CommunicationLogs() {
  const [filterType, setFilterType] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [searchRecipient, setSearchRecipient] = useState("");

  const { data: logs = [] } = trpc.notifications.getCommunicationLogs.useQuery({
    type: filterType as any,
    status: filterStatus as any,
    recipient: searchRecipient,
  });

  const exportMutation = trpc.notifications.exportCommunicationLogs.useMutation();

  const handleExport = async () => {
    try {
      const result = await exportMutation.mutateAsync({
        type: filterType as any,
        status: filterStatus as any,
        recipient: searchRecipient,
      });

      const csv = result.data.map((row: any) => Object.values(row).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `logs-comunicacao-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();

      toast.success("Arquivo exportado com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar logs");
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "whatsapp":
        return <MessageSquare className="h-4 w-4 text-green-500" />;
      case "email":
        return <Mail className="h-4 w-4 text-blue-500" />;
      case "sms":
        return <Phone className="h-4 w-4 text-purple-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-green-600";
      case "delivered":
        return "bg-blue-600";
      case "pending":
        return "bg-yellow-600";
      case "failed":
        return "bg-red-600";
      case "bounced":
        return "bg-orange-600";
      default:
        return "bg-gray-600";
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      sent: "Enviado",
      delivered: "Entregue",
      pending: "Pendente",
      failed: "Falhou",
      bounced: "Devolvido",
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Logs de Comunicação</h1>
        <p className="text-gray-400 mt-2">Visualize o histórico de todas as mensagens enviadas (WhatsApp, Email, SMS)</p>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-gray-300 block mb-2">Tipo de Mensagem</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded px-3 py-2"
              >
                <option value="">Todos</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-300 block mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded px-3 py-2"
              >
                <option value="">Todos</option>
                <option value="sent">Enviado</option>
                <option value="delivered">Entregue</option>
                <option value="pending">Pendente</option>
                <option value="failed">Falhou</option>
                <option value="bounced">Devolvido</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-300 block mb-2">Buscar Destinatário</label>
              <Input
                value={searchRecipient}
                onChange={(e) => setSearchRecipient(e.target.value)}
                placeholder="Email, telefone ou ID..."
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleExport}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Histórico de Mensagens</CardTitle>
          <CardDescription className="text-gray-400">
            Total: {logs.length} mensagem(ns)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Nenhuma mensagem encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Tipo</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Destinatário</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Mensagem</th>
                    <th className="text-left py-3 px-4 text-gray-300 font-semibold">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log: CommunicationLog) => (
                    <tr key={log.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(log.type)}
                          <span className="text-gray-300 capitalize">{log.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-300">{log.recipient}</td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(log.status)}>
                          {getStatusLabel(log.status)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-400 max-w-xs truncate">{log.message}</td>
                      <td className="py-3 px-4 text-gray-400 text-sm">
                        {new Date(log.createdAt).toLocaleDateString("pt-BR")} {new Date(log.createdAt).toLocaleTimeString("pt-BR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-300">Total de Mensagens</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-white">{logs.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-300">Entregues</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-500">
              {logs.filter((l: CommunicationLog) => l.status === "delivered").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-300">Falhadas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-500">
              {logs.filter((l: CommunicationLog) => l.status === "failed").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-300">Taxa de Sucesso</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-500">
              {logs.length > 0
                ? Math.round(
                    ((logs.filter((l: CommunicationLog) => l.status === "delivered").length) / logs.length) * 100
                  )
                : 0}
              %
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
