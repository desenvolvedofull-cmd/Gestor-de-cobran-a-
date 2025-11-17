import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Bell, Send, Users, AlertCircle } from "lucide-react";

export default function SystemNotifications() {
  const [sendToAll, setSendToAll] = useState(false);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"info" | "success" | "warning" | "error" | "update">("info");
  const [actionUrl, setActionUrl] = useState("");
  const [actionLabel, setActionLabel] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendToUserMutation = trpc.systemNotifications.sendToUser.useMutation();
  const sendToAllMutation = trpc.systemNotifications.sendToAll.useMutation();

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      toast.error("Título e mensagem são obrigatórios");
      return;
    }

    if (!sendToAll && !userId.trim()) {
      toast.error("Selecione um usuário ou marque 'Enviar para Todos'");
      return;
    }

    setIsLoading(true);
    try {
      if (sendToAll) {
        await sendToAllMutation.mutateAsync({
          title,
          message,
          type,
          actionUrl: actionUrl || undefined,
          actionLabel: actionLabel || undefined,
        });
        toast.success("Notificação enviada para todos os usuários!");
      } else {
        await sendToUserMutation.mutateAsync({
          userId: parseInt(userId),
          title,
          message,
          type,
          actionUrl: actionUrl || undefined,
          actionLabel: actionLabel || undefined,
        });
        toast.success("Notificação enviada com sucesso!");
      }

      // Reset form
      setTitle("");
      setMessage("");
      setType("info");
      setActionUrl("");
      setActionLabel("");
      setUserId("");
      setSendToAll(false);
    } catch (error) {
      toast.error("Erro ao enviar notificação");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Bell className="w-8 h-8" />
          Notificações de Sistema
        </h1>
        <p className="text-muted-foreground mt-2">
          Envie notificações para usuários do sistema sobre atualizações e informações importantes
        </p>
      </div>

      {/* Main Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Enviar Nova Notificação</CardTitle>
          <CardDescription>
            Crie e envie uma notificação para usuários específicos ou para todos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Recipient Selection */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Destinatário</Label>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="specific-user"
                  name="recipient"
                  checked={!sendToAll}
                  onChange={() => setSendToAll(false)}
                  className="w-4 h-4"
                />
                <Label htmlFor="specific-user" className="flex-1 cursor-pointer">
                  Enviar para um usuário específico
                </Label>
              </div>
              {!sendToAll && (
                <Input
                  placeholder="ID do usuário"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  type="number"
                  className="ml-7"
                />
              )}

              <div className="flex items-center gap-3 mt-4">
                <input
                  type="radio"
                  id="all-users"
                  name="recipient"
                  checked={sendToAll}
                  onChange={() => setSendToAll(true)}
                  className="w-4 h-4"
                />
                <Label htmlFor="all-users" className="flex-1 cursor-pointer flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Enviar para todos os usuários
                </Label>
              </div>
            </div>
          </div>

          {/* Notification Content */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Conteúdo da Notificação</Label>
            
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Nova funcionalidade disponível"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Mensagem *</Label>
              <Textarea
                id="message"
                placeholder="Descreva a notificação com detalhes..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Notificação</Label>
              <Select value={type} onValueChange={(value: any) => setType(value)}>
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">ℹ️ Informação</SelectItem>
                  <SelectItem value="success">✅ Sucesso</SelectItem>
                  <SelectItem value="warning">⚠️ Aviso</SelectItem>
                  <SelectItem value="error">❌ Erro</SelectItem>
                  <SelectItem value="update">🔄 Atualização</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Action Button (Optional) */}
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <Label className="text-base font-semibold">Ação Opcional</Label>
            <p className="text-sm text-muted-foreground">
              Adicione um botão de ação na notificação (ex: link para nova página)
            </p>

            <div className="space-y-2">
              <Label htmlFor="actionUrl">URL da Ação</Label>
              <Input
                id="actionUrl"
                placeholder="Ex: /nova-funcionalidade"
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="actionLabel">Texto do Botão</Label>
              <Input
                id="actionLabel"
                placeholder="Ex: Ver Agora"
                value={actionLabel}
                onChange={(e) => setActionLabel(e.target.value)}
              />
            </div>
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSend}
            disabled={isLoading}
            size="lg"
            className="w-full"
          >
            <Send className="w-4 h-4 mr-2" />
            {isLoading ? "Enviando..." : "Enviar Notificação"}
          </Button>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <AlertCircle className="w-5 h-5" />
            Dicas de Uso
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>• Use notificações para comunicar atualizações importantes do sistema</p>
          <p>• Mantenha as mensagens concisas e claras</p>
          <p>• Use o tipo apropriado (info, success, warning, error, update)</p>
          <p>• Adicione ações opcionais para direcionar usuários a novas funcionalidades</p>
          <p>• Os usuários podem marcar notificações como lidas ou deletá-las</p>
        </CardContent>
      </Card>
    </div>
  );
}
