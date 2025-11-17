import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, Clock, TrendingUp, BarChart3 } from "lucide-react";

export default function SmartScheduling() {
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState({
    isEnabled: true,
    optimizeByResponseRate: true,
    preferredHours: "09:00-18:00",
    timezone: "America/Sao_Paulo",
    minHoursBetweenMessages: 24,
  });

  const [metrics] = useState([
    { customerId: 1, name: "Maria Santos", responseRate: 85, bestHour: 14, avgResponseTime: 45 },
    { customerId: 2, name: "Pedro Costa", responseRate: 62, bestHour: 10, avgResponseTime: 120 },
    { customerId: 3, name: "Ana Silva", responseRate: 78, bestHour: 19, avgResponseTime: 60 },
  ]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Configurações de agendamento salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agendamento Inteligente</h1>
        <p className="text-muted-foreground mt-2">
          Envie mensagens nos horários em que seus clientes têm maior probabilidade de responder
        </p>
      </div>

      <div className="grid gap-6">
        {/* Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Agendamento Inteligente Ativo</p>
                <p className="text-sm text-muted-foreground">Otimizar horários de envio automaticamente</p>
              </div>
              <Switch
                checked={config.isEnabled}
                onCheckedChange={(checked) => setConfig({ ...config, isEnabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Otimizar por Taxa de Resposta</p>
                <p className="text-sm text-muted-foreground">Usar histórico de resposta para cada cliente</p>
              </div>
              <Switch
                checked={config.optimizeByResponseRate}
                onCheckedChange={(checked) => setConfig({ ...config, optimizeByResponseRate: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Configurações */}
        <Card>
          <CardHeader>
            <CardTitle>Configurações de Horário</CardTitle>
            <CardDescription>Defina os horários preferidos para envio</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="preferredHours">Horário Preferido (HH:MM-HH:MM)</Label>
              <Input
                id="preferredHours"
                value={config.preferredHours}
                onChange={(e) => setConfig({ ...config, preferredHours: e.target.value })}
                placeholder="09:00-18:00"
              />
              <p className="text-sm text-muted-foreground">Ex: 09:00-18:00 (9h da manhã até 18h)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Fuso Horário</Label>
              <Select value={config.timezone} onValueChange={(value) => setConfig({ ...config, timezone: value })}>
                <SelectTrigger id="timezone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
                  <SelectItem value="America/Fortaleza">Fortaleza (GMT-3)</SelectItem>
                  <SelectItem value="America/Manaus">Manaus (GMT-4)</SelectItem>
                  <SelectItem value="America/Anchorage">Anchorage (GMT-9)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Horas Mínimas Entre Mensagens: {config.minHoursBetweenMessages}</Label>
              <p className="text-sm text-muted-foreground">
                Evitar enviar múltiplas mensagens para o mesmo cliente em pouco tempo
              </p>
              <Slider
                value={[config.minHoursBetweenMessages]}
                onValueChange={(value) => setConfig({ ...config, minHoursBetweenMessages: value[0] })}
                min={1}
                max={168}
                step={1}
                className="w-full"
              />
            </div>
          </CardContent>
        </Card>

        {/* Métricas de Resposta */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Métricas de Resposta por Cliente
            </CardTitle>
            <CardDescription>Histórico de resposta para otimização</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {metrics.map((metric) => (
                <div key={metric.customerId} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium">{metric.name}</p>
                      <p className="text-sm text-muted-foreground">Taxa de resposta: {metric.responseRate}%</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Melhor horário: {metric.bestHour}:00</p>
                      <p className="text-sm text-muted-foreground">Resposta média: {metric.avgResponseTime}min</p>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${metric.responseRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Dicas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Como Funciona
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>📊 O sistema analisa o histórico de resposta de cada cliente</p>
            <p>⏰ Identifica os horários em que o cliente tem maior probabilidade de responder</p>
            <p>🎯 Agenda automaticamente mensagens para esses horários</p>
            <p>📈 Aumenta a taxa de resposta e engajamento</p>
            <p>🔄 Aprende continuamente com novas interações</p>
          </CardContent>
        </Card>

        {/* Botão Salvar */}
        <Button
          onClick={handleSave}
          disabled={isLoading}
          size="lg"
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Configurações"
          )}
        </Button>
      </div>
    </div>
  );
}
