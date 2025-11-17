import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { AlertCircle, Bell, CheckCircle2, Clock } from "lucide-react";

export default function DelayedNotificationSettings() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [delayDays, setDelayDays] = useState(7);
  const [notificationType, setNotificationType] = useState<"dashboard" | "email" | "both">("dashboard");
  const [sendToEmail, setSendToEmail] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: config, isLoading } = trpc.delayedNotifications.getConfig.useQuery();
  const updateConfigMutation = trpc.delayedNotifications.updateConfig.useMutation();
  const { data: unreadCount } = trpc.delayedNotifications.getUnread.useQuery();

  useEffect(() => {
    if (config) {
      setIsEnabled(config.isEnabled);
      setDelayDays(config.delayDays);
      setNotificationType(config.notificationType);
      setSendToEmail(config.sendToEmail || false);
      setEmailAddress(config.emailAddress || "");
    }
  }, [config]);

  const handleSave = async () => {
    if (sendToEmail && !emailAddress) {
      toast.error("Por favor, insira um email válido");
      return;
    }

    setIsSaving(true);
    try {
      await updateConfigMutation.mutateAsync({
        isEnabled,
        delayDays,
        notificationType,
        sendToEmail,
        emailAddress: sendToEmail ? emailAddress : undefined,
      });
      toast.success("Configurações salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notificações de Atraso</h1>
        <p className="text-muted-foreground mt-2">
          Configure como você deseja ser notificado sobre clientes com atraso
        </p>
      </div>

      {/* Status de Notificações */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            Status de Notificações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">
                {isEnabled ? "Notificações Ativas" : "Notificações Desativadas"}
              </p>
              <p className="text-sm text-muted-foreground">
                {isEnabled
                  ? `Você será notificado sobre clientes com ${delayDays} dias de atraso`
                  : "Nenhuma notificação será enviada"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
              <span className="text-sm font-medium">
                {isEnabled ? "Ativo" : "Inativo"}
              </span>
            </div>
          </div>

          {unreadCount && unreadCount.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-blue-900">
                  Você tem {unreadCount.length} notificação(ões) pendente(s)
                </p>
                <p className="text-sm text-blue-700">
                  Acesse a página de notificações para visualizá-las
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configurações */}
      {isEnabled && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Configurações de Notificação
            </CardTitle>
            <CardDescription>
              Personalize como e quando você recebe notificações de atraso
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Dias de Atraso */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Notificar após quantos dias de atraso?
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={delayDays}
                  onChange={(e) => setDelayDays(parseInt(e.target.value))}
                  className="flex-1"
                />
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{delayDays}</div>
                  <div className="text-xs text-muted-foreground">dias</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Notificações serão criadas para dívidas em atraso há {delayDays} dias ou mais
              </p>
            </div>

            {/* Tipo de Notificação */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Tipo de Notificação
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-muted">
                  <input
                    type="radio"
                    name="notificationType"
                    value="dashboard"
                    checked={notificationType === "dashboard"}
                    onChange={(e) => setNotificationType(e.target.value as any)}
                  />
                  <span className="text-sm">
                    <strong>Dashboard</strong> - Apenas no painel do sistema
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-muted">
                  <input
                    type="radio"
                    name="notificationType"
                    value="email"
                    checked={notificationType === "email"}
                    onChange={(e) => setNotificationType(e.target.value as any)}
                  />
                  <span className="text-sm">
                    <strong>Email</strong> - Apenas por email
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-muted">
                  <input
                    type="radio"
                    name="notificationType"
                    value="both"
                    checked={notificationType === "both"}
                    onChange={(e) => setNotificationType(e.target.value as any)}
                  />
                  <span className="text-sm">
                    <strong>Ambos</strong> - Dashboard e Email
                  </span>
                </label>
              </div>
            </div>

            {/* Email Adicional */}
            {(notificationType === "email" || notificationType === "both") && (
              <div>
                <label className="flex items-center gap-2 cursor-pointer mb-3">
                  <input
                    type="checkbox"
                    checked={sendToEmail}
                    onChange={(e) => setSendToEmail(e.target.checked)}
                  />
                  <span className="text-sm font-medium">
                    Enviar para um email adicional
                  </span>
                </label>
                {sendToEmail && (
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Informações */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <CheckCircle2 className="w-5 h-5" />
            Como Funciona
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>
            ✓ O sistema verifica automaticamente as dívidas em atraso a cada hora
          </p>
          <p>
            ✓ Notificações são criadas apenas no dashboard (não envia para celular)
          </p>
          <p>
            ✓ Você pode configurar para receber também por email
          </p>
          <p>
            ✓ Cada dívida gera apenas uma notificação (sem duplicatas)
          </p>
          <p>
            ✓ Você pode marcar como lida ou descartar as notificações
          </p>
        </CardContent>
      </Card>

      {/* Botão de Salvar */}
      {isEnabled && (
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSaving ? "Salvando..." : "Salvar Configurações"}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (config) {
                setIsEnabled(config.isEnabled);
                setDelayDays(config.delayDays);
                setNotificationType(config.notificationType);
                setSendToEmail(config.sendToEmail || false);
                setEmailAddress(config.emailAddress || "");
              }
            }}
          >
            Cancelar
          </Button>
        </div>
      )}

      {!isEnabled && (
        <div className="flex gap-2">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isSaving ? "Salvando..." : "Desativar Notificações"}
          </Button>
        </div>
      )}
    </div>
  );
}
