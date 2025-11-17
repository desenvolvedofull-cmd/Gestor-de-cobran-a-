import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, Brain, MessageSquare, Mail } from "lucide-react";

export default function ChatbotSettings() {
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState({
    isEnabled: true,
    systemPrompt: `Você é um assistente de cobrança profissional e educado. 
Você ajuda clientes a resolver dúvidas sobre suas dívidas, oferece opções de pagamento e tenta negociar prazos.
Sempre seja respeitoso, empático e ofereça soluções práticas.
Contexto da dívida será fornecido em cada mensagem.`,
    model: "gpt-4",
    temperature: 7,
    maxTokens: 500,
    respondToWhatsapp: true,
    respondToEmail: true,
  });

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success("Configurações do chatbot salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações do Chatbot com IA</h1>
        <p className="text-muted-foreground mt-2">
          Configure como o assistente de IA responde automaticamente às mensagens dos clientes
        </p>
      </div>

      <div className="grid gap-6">
        {/* Status do Chatbot */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Status do Chatbot
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Chatbot Ativo</p>
                <p className="text-sm text-muted-foreground">O assistente responderá automaticamente</p>
              </div>
              <Switch
                checked={config.isEnabled}
                onCheckedChange={(checked) => setConfig({ ...config, isEnabled: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Configurações do Modelo */}
        <Card>
          <CardHeader>
            <CardTitle>Modelo de IA</CardTitle>
            <CardDescription>Selecione o modelo e ajuste os parâmetros</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Modelo</Label>
              <Select value={config.model} onValueChange={(value) => setConfig({ ...config, model: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-4">GPT-4 (Mais preciso)</SelectItem>
                  <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo (Mais rápido)</SelectItem>
                  <SelectItem value="claude-3">Claude 3 (Alternativa)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Temperatura: {config.temperature / 10}</Label>
              <p className="text-sm text-muted-foreground">
                Controla criatividade (0 = determinístico, 1 = criativo)
              </p>
              <Slider
                value={[config.temperature]}
                onValueChange={(value) => setConfig({ ...config, temperature: value[0] })}
                min={0}
                max={10}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxTokens">Tokens Máximos por Resposta</Label>
              <Input
                id="maxTokens"
                type="number"
                value={config.maxTokens}
                onChange={(e) => setConfig({ ...config, maxTokens: parseInt(e.target.value) })}
                min={100}
                max={2000}
              />
              <p className="text-sm text-muted-foreground">Limite de tamanho da resposta</p>
            </div>
          </CardContent>
        </Card>

        {/* Prompt do Sistema */}
        <Card>
          <CardHeader>
            <CardTitle>Instrução do Sistema</CardTitle>
            <CardDescription>Define o comportamento e personalidade do chatbot</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={config.systemPrompt}
              onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
              placeholder="Digite as instruções para o chatbot..."
              rows={8}
              className="font-mono text-sm"
            />
            <p className="text-sm text-muted-foreground mt-2">
              Seja específico sobre como o chatbot deve se comportar, tom de voz e objetivos
            </p>
          </CardContent>
        </Card>

        {/* Canais de Resposta */}
        <Card>
          <CardHeader>
            <CardTitle>Canais de Resposta Automática</CardTitle>
            <CardDescription>Selecione em quais canais o chatbot responderá</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5" />
                <div>
                  <p className="font-medium">WhatsApp</p>
                  <p className="text-sm text-muted-foreground">Responder mensagens via WhatsApp</p>
                </div>
              </div>
              <Switch
                checked={config.respondToWhatsapp}
                onCheckedChange={(checked) => setConfig({ ...config, respondToWhatsapp: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5" />
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">Responder mensagens via Email</p>
                </div>
              </div>
              <Switch
                checked={config.respondToEmail}
                onCheckedChange={(checked) => setConfig({ ...config, respondToEmail: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Dicas de Uso */}
        <Card>
          <CardHeader>
            <CardTitle>Dicas para Melhor Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>✅ Use prompts específicos sobre cobrança e negociação</p>
            <p>✅ Inclua exemplos de respostas desejadas no prompt</p>
            <p>✅ Teste com alguns clientes antes de ativar para todos</p>
            <p>✅ Monitore as respostas e ajuste o prompt conforme necessário</p>
            <p>✅ Use temperatura baixa (0.3-0.5) para respostas consistentes</p>
            <p>✅ Use temperatura alta (0.7-0.9) para respostas mais criativas</p>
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
