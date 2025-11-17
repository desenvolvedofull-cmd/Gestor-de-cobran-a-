import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Save, Key, Bell, Shield, Zap } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [whatsappKey, setWhatsappKey] = useState("sk_test_*****");
  const [mercadoPagoKey, setMercadoPagoKey] = useState("sk_test_*****");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [whatsappNotifications, setWhatsappNotifications] = useState(true);

  const handleSave = () => {
    toast.success("Configurações salvas com sucesso!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Configurações</h1>
        <p className="text-gray-400 mt-2">Gerencie as configurações do seu sistema</p>
      </div>

      {/* WhatsApp Integration */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-green-400" />
            <CardTitle className="text-white">Integração WhatsApp</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Configure sua conexão com WhatsApp Business API</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Chave de API WhatsApp</label>
            <Input
              type="password"
              value={whatsappKey}
              onChange={(e) => setWhatsappKey(e.target.value)}
              className="bg-gray-700 border-gray-600 text-white"
              placeholder="sk_test_..."
            />
            <p className="text-xs text-gray-500 mt-2">Obtenha sua chave em https://www.whatsapp.com/business/api</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Número de Telefone</label>
            <Input
              value="+55 11 98765-4321"
              disabled
              className="bg-gray-700 border-gray-600 text-gray-400"
            />
            <p className="text-xs text-gray-500 mt-2">Seu número de WhatsApp Business</p>
          </div>
          <div className="flex items-center justify-between p-3 bg-green-900/20 border border-green-700 rounded-lg">
            <span className="text-sm text-green-400">Conexão ativa e verificada</span>
            <Badge className="bg-green-600 text-white">Conectado</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Mercado Pago Integration */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-blue-400" />
            <CardTitle className="text-white">Integração Mercado Pago</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Configure pagamentos via Mercado Pago</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Chave de Acesso</label>
            <Input
              type="password"
              value={mercadoPagoKey}
              onChange={(e) => setMercadoPagoKey(e.target.value)}
              className="bg-gray-700 border-gray-600 text-white"
              placeholder="sk_test_..."
            />
            <p className="text-xs text-gray-500 mt-2">Obtenha sua chave em https://www.mercadopago.com.br/developers</p>
          </div>
          <div className="flex items-center justify-between p-3 bg-yellow-900/20 border border-yellow-700 rounded-lg">
            <span className="text-sm text-yellow-400">Modo de teste ativo</span>
            <Badge className="bg-yellow-600 text-white">Teste</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-yellow-400" />
            <CardTitle className="text-white">Notificações</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Configure como você quer ser notificado</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
            <div>
              <p className="font-medium text-white">Notificações por Email</p>
              <p className="text-sm text-gray-400">Receba alertas sobre cobranças e pagamentos</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="w-5 h-5 rounded"
            />
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
            <div>
              <p className="font-medium text-white">Notificações por WhatsApp</p>
              <p className="text-sm text-gray-400">Receba mensagens no seu WhatsApp</p>
            </div>
            <input
              type="checkbox"
              checked={whatsappNotifications}
              onChange={(e) => setWhatsappNotifications(e.target.checked)}
              className="w-5 h-5 rounded"
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-red-400" />
            <CardTitle className="text-white">Segurança</CardTitle>
          </div>
          <CardDescription className="text-gray-400">Gerencie sua segurança e privacidade</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full border-gray-700 text-gray-300 hover:bg-gray-700">
            Alterar Senha
          </Button>
          <Button variant="outline" className="w-full border-gray-700 text-gray-300 hover:bg-gray-700">
            Ativar Autenticação de Dois Fatores
          </Button>
          <Button variant="outline" className="w-full border-red-700 text-red-400 hover:bg-red-900/20">
            Deletar Conta
          </Button>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
          <Save className="h-4 w-4 mr-2" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
