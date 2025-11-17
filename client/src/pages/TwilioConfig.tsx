import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Phone, Lock, Key } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function TwilioConfig() {
  const [accountSid, setAccountSid] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const { data: config, isLoading: isLoadingConfig } = trpc.twilio.getConfig.useQuery();
  const saveConfigMutation = trpc.twilio.saveConfig.useMutation();
  const testConnectionMutation = trpc.twilio.testConnection.useMutation();
  const deleteConfigMutation = trpc.twilio.deleteConfig.useMutation();
  const updateStatusMutation = trpc.twilio.updateStatus.useMutation();

  useEffect(() => {
    if (config) {
      setAccountSid(config.accountSid || "");
      setPhoneNumber(config.phoneNumber || "");
      // Não mostrar o token por segurança
    }
  }, [config]);

  const handleSave = async () => {
    if (!accountSid.trim() || !authToken.trim() || !phoneNumber.trim()) {
      toast.error("Todos os campos são obrigatórios");
      return;
    }

    setIsLoading(true);
    try {
      await saveConfigMutation.mutateAsync({
        accountSid,
        authToken,
        phoneNumber,
      });
      toast.success("Credenciais do Twilio salvas com sucesso!");
      setAuthToken(""); // Limpar o token após salvar
    } catch (error: any) {
      toast.error(error.message || "Erro ao salvar credenciais");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const result = await testConnectionMutation.mutateAsync();
      if (result.success) {
        toast.success(result.message || "Conexão com Twilio estabelecida!");
      } else {
        toast.error(result.error || "Falha ao conectar com Twilio");
      }
    } catch (error: any) {
      toast.error(error.message || "Erro ao testar conexão");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja remover as credenciais do Twilio?")) return;

    setIsLoading(true);
    try {
      await deleteConfigMutation.mutateAsync();
      toast.success("Credenciais removidas com sucesso!");
      setAccountSid("");
      setAuthToken("");
      setPhoneNumber("");
    } catch (error: any) {
      toast.error(error.message || "Erro ao remover credenciais");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!config) return;

    try {
      await updateStatusMutation.mutateAsync({
        isActive: !config.isActive,
      });
      toast.success(
        config.isActive ? "Twilio desativado" : "Twilio ativado"
      );
    } catch (error: any) {
      toast.error(error.message || "Erro ao atualizar status");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuração do Twilio</h1>
        <p className="text-gray-400 mt-2">
          Configure suas credenciais do Twilio para enviar SMS
        </p>
      </div>

      {/* Status Card */}
      {config && (
        <Card className={config.isActive ? "border-green-500" : "border-gray-600"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {config.isActive ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Twilio Ativo
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  Twilio Inativo
                </>
              )}
            </CardTitle>
            <CardDescription>
              {config.isActive
                ? `Usando número: ${config.phoneNumber}`
                : "Nenhuma configuração ativa"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleToggleStatus}
              disabled={isLoading}
              variant={config.isActive ? "destructive" : "default"}
            >
              {config.isActive ? "Desativar" : "Ativar"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Credenciais Card */}
      <Card>
        <CardHeader>
          <CardTitle>Credenciais do Twilio</CardTitle>
          <CardDescription>
            Insira suas credenciais de conta do Twilio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              <Key className="w-4 h-4 inline mr-2" />
              Account SID *
            </label>
            <Input
              placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              value={accountSid}
              onChange={(e) => setAccountSid(e.target.value)}
              disabled={isLoadingConfig}
            />
            <p className="text-xs text-gray-400 mt-1">
              Encontre em: Twilio Console → Account Info
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Lock className="w-4 h-4 inline mr-2" />
              Auth Token *
            </label>
            <div className="relative">
              <Input
                type={showToken ? "text" : "password"}
                placeholder="Seu Auth Token"
                value={authToken}
                onChange={(e) => setAuthToken(e.target.value)}
                disabled={isLoadingConfig}
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-300"
              >
                {showToken ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Encontre em: Twilio Console → Account Info (abaixo do Account SID)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Número de Telefone *
            </label>
            <Input
              placeholder="+55 11 98765-4321"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isLoadingConfig}
            />
            <p className="text-xs text-gray-400 mt-1">
              Seu número de telefone Twilio (com código do país)
            </p>
          </div>

          <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4 mt-4">
            <h4 className="font-semibold text-blue-300 mb-2">Como obter suas credenciais:</h4>
            <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
              <li>Acesse <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">console.twilio.com</a></li>
              <li>Clique em "Account Info" no menu à esquerda</li>
              <li>Copie seu Account SID</li>
              <li>Clique em "Show" para revelar seu Auth Token</li>
              <li>Vá para "Phone Numbers" → "Manage Numbers"</li>
              <li>Copie seu número de telefone Twilio</li>
            </ol>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={handleSave}
              disabled={isLoading || isLoadingConfig}
              className="flex-1"
            >
              {isLoading ? "Salvando..." : "Salvar Credenciais"}
            </Button>
            {config && (
              <>
                <Button
                  onClick={handleTestConnection}
                  disabled={isLoading || isLoadingConfig}
                  variant="outline"
                >
                  {isLoading ? "Testando..." : "Testar Conexão"}
                </Button>
                <Button
                  onClick={handleDelete}
                  disabled={isLoading || isLoadingConfig}
                  variant="destructive"
                >
                  Remover
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Informações Card */}
      <Card>
        <CardHeader>
          <CardTitle>Informações Importantes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-300">
          <div>
            <h4 className="font-semibold text-white mb-1">🔒 Segurança</h4>
            <p>Suas credenciais são criptografadas e armazenadas com segurança. Nunca compartilhe seu Auth Token.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">💰 Custos</h4>
            <p>Cada SMS enviado via Twilio terá um custo associado à sua conta. Verifique os preços em twilio.com/pricing.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">📱 Número de Telefone</h4>
            <p>Use um número de telefone Twilio verificado. Você pode comprar números em sua conta Twilio.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-1">✅ Teste</h4>
            <p>Use o botão "Testar Conexão" para verificar se suas credenciais estão corretas antes de usar em produção.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
