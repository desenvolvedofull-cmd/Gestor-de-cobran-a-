import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, CheckCircle2, AlertCircle, Clock, TrendingUp, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function SMSDashboard() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: stats } = trpc.twilio.getSMSStats.useQuery();
  const { data: history, refetch: refetchHistory } = trpc.twilio.getSMSHistory.useQuery();
  const sendMutation = trpc.twilio.sendSMS.useMutation();

  const handleSendSMS = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber || !message) {
      toast.error("Preencha todos os campos");
      return;
    }

    setIsLoading(true);

    try {
      const result = await sendMutation.mutateAsync({
        phoneNumber,
        message,
      });

      if (result.success) {
        toast.success("SMS enviado com sucesso!");
        setPhoneNumber("");
        setMessage("");
        refetchHistory();
      } else {
        toast.error(`Erro ao enviar SMS: ${result.error}`);
      }
    } catch (error) {
      toast.error("Erro ao enviar SMS");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return <Badge className="bg-green-600">Enviado</Badge>;
      case "failed":
        return <Badge className="bg-red-600">Falha</Badge>;
      case "pending":
        return <Badge className="bg-yellow-600">Pendente</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "failed":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <MessageSquare className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard de SMS</h1>
        <p className="text-gray-400 mt-2">Envie SMS e acompanhe o histórico de mensagens</p>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-400">Total de SMS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-400">Enviados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{stats.sent}</div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-red-400">Falhas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{stats.failed}</div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-yellow-400">Pendentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-400 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Taxa de Sucesso
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">{stats.successRate}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Formulário de Envio */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Send className="h-5 w-5 text-blue-400" />
            Enviar SMS
          </CardTitle>
          <CardDescription className="text-gray-400">
            Envie uma mensagem SMS para um cliente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSendSMS} className="space-y-4">
            <div>
              <Label htmlFor="phoneNumber" className="text-gray-300">
                Número de Telefone
              </Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+55 11 99999-9999"
                className="bg-gray-700 border-gray-600 text-white mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="message" className="text-gray-300">
                Mensagem
              </Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Digite sua mensagem aqui..."
                className="bg-gray-700 border-gray-600 text-white mt-2"
                rows={4}
                required
              />
              <p className="text-xs text-gray-400 mt-2">
                {message.length} caracteres
              </p>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 w-full"
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Enviar SMS
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Histórico de SMS */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Histórico de SMS</CardTitle>
          <CardDescription className="text-gray-400">
            Últimas mensagens enviadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {history && history.length > 0 ? (
              history.slice().reverse().map((msg: any, index: number) => (
                <div
                  key={index}
                  className="p-3 bg-gray-700 rounded-lg border border-gray-600 hover:border-gray-500 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      {getStatusIcon(msg.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium break-all">{msg.phoneNumber}</p>
                        <p className="text-gray-300 text-sm mt-1 break-words">{msg.message}</p>
                        <p className="text-gray-500 text-xs mt-2">
                          {msg.sentAt ? new Date(msg.sentAt).toLocaleString("pt-BR") : "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {getStatusBadge(msg.status)}
                    </div>
                  </div>
                  {msg.errorMessage && (
                    <p className="text-red-400 text-xs mt-2">Erro: {msg.errorMessage}</p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">Nenhum SMS enviado ainda</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
