import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Mail, Check, X, Loader2, TestTube } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface EmailConfig {
  id: number;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Date;
}

export default function EmailSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [formData, setFormData] = useState({
    smtpHost: "",
    smtpPort: 587,
    smtpUser: "",
    smtpPassword: "",
    fromEmail: "",
    fromName: "",
  });

  const { data: config } = trpc.notifications.getEmailConfig.useQuery();
  const saveMutation = trpc.notifications.saveEmailConfig.useMutation();
  const testMutation = trpc.notifications.testEmailConnection.useMutation();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await saveMutation.mutateAsync(formData);
      toast.success("Configurações de email salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações de email");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async () => {
    if (!testEmail) {
      toast.error("Digite um email para teste");
      return;
    }

    setIsLoading(true);
    try {
      const result = await testMutation.mutateAsync({
        ...formData,
        testEmail,
      });

      if (result.success) {
        toast.success("✅ Conexão SMTP testada com sucesso!");
        toast.info(`Email de teste enviado para ${testEmail}`);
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
        <h1 className="text-3xl font-bold text-white">Configurações de Email</h1>
        <p className="text-gray-400 mt-2">Gerencie suas configurações SMTP para envio de emails</p>
      </div>

      {/* Status Card */}
      {config && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-400" />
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
          </CardContent>
        </Card>
      )}

      {/* Configuration Form */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Configuração SMTP</CardTitle>
          <CardDescription className="text-gray-400">
            Configure suas credenciais SMTP para enviar emails
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="smtpHost" className="text-gray-300">Host SMTP</Label>
                <Input
                  id="smtpHost"
                  value={formData.smtpHost}
                  onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                  placeholder="smtp.gmail.com"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
              <div>
                <Label htmlFor="smtpPort" className="text-gray-300">Porta</Label>
                <Input
                  id="smtpPort"
                  type="number"
                  value={formData.smtpPort}
                  onChange={(e) => setFormData({ ...formData, smtpPort: parseInt(e.target.value) })}
                  placeholder="587"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="smtpUser" className="text-gray-300">Usuário SMTP</Label>
                <Input
                  id="smtpUser"
                  value={formData.smtpUser}
                  onChange={(e) => setFormData({ ...formData, smtpUser: e.target.value })}
                  placeholder="seu-email@gmail.com"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
              <div>
                <Label htmlFor="smtpPassword" className="text-gray-300">Senha SMTP</Label>
                <Input
                  id="smtpPassword"
                  type="password"
                  value={formData.smtpPassword}
                  onChange={(e) => setFormData({ ...formData, smtpPassword: e.target.value })}
                  placeholder="••••••••"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fromEmail" className="text-gray-300">Email de Origem</Label>
                <Input
                  id="fromEmail"
                  type="email"
                  value={formData.fromEmail}
                  onChange={(e) => setFormData({ ...formData, fromEmail: e.target.value })}
                  placeholder="noreply@seudominio.com"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
              <div>
                <Label htmlFor="fromName" className="text-gray-300">Nome de Origem</Label>
                <Input
                  id="fromName"
                  value={formData.fromName}
                  onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                  placeholder="Seu Negócio"
                  className="bg-gray-700 border-gray-600 text-white mt-2"
                  required
                />
              </div>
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
            <TestTube className="h-5 w-5 text-purple-400" />
            Testar Conexão
          </CardTitle>
          <CardDescription className="text-gray-400">
            Envie um email de teste para validar suas configurações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="testEmail" className="text-gray-300">Email de Teste</Label>
              <Input
                id="testEmail"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="seu-email@exemplo.com"
                className="bg-gray-700 border-gray-600 text-white mt-2"
              />
            </div>
            <Button
              onClick={handleTestConnection}
              disabled={isLoading || !testEmail}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Enviar Email de Teste
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Help Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Dicas de Configuração</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-300">
          <div>
            <p className="font-semibold text-white mb-1">Gmail:</p>
            <p>Host: smtp.gmail.com | Porta: 587 | Use senha de app específica</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">Outlook:</p>
            <p>Host: smtp-mail.outlook.com | Porta: 587</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">SendGrid:</p>
            <p>Host: smtp.sendgrid.net | Porta: 587 | Usuário: apikey</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
