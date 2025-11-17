import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Phone, Check, X, Loader2, TestTube } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface TwilioConfig {
  id: number;
  accountSid: string;
  phoneNumber: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Date;
}

export default function TwilioSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    accountSid: "",
    authToken: "",
    phoneNumber: "",
  });

  const { data: config } = trpc.twilio.getConfig.useQuery();
  const saveMutation = trpc.twilio.saveConfig.useMutation();
  const testMutation = trpc.twilio.testConnection.useMutation();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await saveMutation.mutateAsync(formData);
      toast.success("Configurações de Twilio salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações de Twilio");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const result = await testMutation.mutateAsync();

      if (result.success) {
        toast.success("✅ Conexão com Twilio estabelecida com sucesso!");
        toast.info(result.message);
      } else {
        toast.error(`❌ Erro na conexão: ${result.error}`);
      }
    } catch (error) {
      toast.error("Erro ao testar conexão");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Configurações de SMS (Twilio)</h1>
        <p className="text-gray-400 mt-2">Gerencie suas configurações de Twilio para envio de SMS</p>
      </div>

      {/* Status Card */}
      {config && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Phone className="h-5 w-5 text-green-400" />
              Status da Configuração
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-400">Status</p>
                <div className="flex items-center gap-2 mt-2">
                  {config.isActive ? (
                    <>
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="text-green-500 font-semibold">Ativo</span>
                    </>
                  ) : (
                    <>
                      <X className="h-5 w-5 text-red-500" />
                      <span className="text-red-500 font-semibold">Inativo</span>
                    </>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-400">Verificação</p>
                <div className="flex items-center gap-2 mt-2">
                  {config.isVerified ? (
                    <>
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="text-green-500 font-semibold">Verificado</span>
                    </>
                  ) : (
                    <>
                      <X className="h-5 w-5 text-yellow-500" />
                      <span className="text-yellow-500 font-semibold">Não Verificado</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 p-3 bg-gray-700 rounded">
              <p className="text-sm text-gray-300">
                <strong>Número de Telefone:</strong> {config.phoneNumber}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configuration Form */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Configuração Twilio</CardTitle>
          <CardDescription className="text-gray-400">
            Configure suas credenciais do Twilio para enviar SMS
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="accountSid" className="text-gray-300">Account SID</Label>
              <Input
                id="accountSid"
                value={formData.accountSid}
                onChange={(e) => setFormData({ ...formData, accountSid: e.target.value })}
                placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                className="bg-gray-700 border-gray-600 text-white mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="authToken" className="text-gray-300">Auth Token</Label>
              <Input
                id="authToken"
                type="password"
                value={formData.authToken}
                onChange={(e) => setFormData({ ...formData, authToken: e.target.value })}
                placeholder="••••••••"
                className="bg-gray-700 border-gray-600 text-white mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="phoneNumber" className="text-gray-300">Número de Telefone Twilio</Label>
              <Input
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                placeholder="+55 11 99999-9999"
                className="bg-gray-700 border-gray-600 text-white mt-2"
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700">
                {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Salvar Configurações
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Test Connection Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TestTube className="h-5 w-5 text-green-400" />
            Testar Conexão
          </CardTitle>
          <CardDescription className="text-gray-400">
            Valide suas credenciais do Twilio
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleTestConnection}
            disabled={isLoading}
            className="bg-green-600 hover:bg-green-700"
          >
            {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Testar Conexão
          </Button>
        </CardContent>
      </Card>

      {/* Help Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Como Configurar Twilio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-300">
          <div>
            <p className="font-semibold text-white mb-1">1. Criar Conta Twilio</p>
            <p>Acesse twilio.com e crie uma conta gratuita ou paga</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">2. Obter Credenciais</p>
            <p>No console do Twilio, encontre seu Account SID e Auth Token</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">3. Comprar Número de Telefone</p>
            <p>Adquira um número de telefone Twilio para enviar SMS</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">4. Verificar Números (Trial)</p>
            <p>Se estiver em trial, verifique os números que receberão SMS</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
