import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, Plus, Trash2, CheckCircle, AlertCircle } from "lucide-react";

interface AutoResponseRule {
  id: number;
  name: string;
  keywords: string[];
  action: "mark_paid" | "send_message" | "create_task" | "escalate";
  actionValue: string;
  isActive: boolean;
  priority: number;
}

export default function AutoResponse() {
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    keywords: "",
    action: "mark_paid" as const,
    actionValue: "",
    priority: 5,
  });

  const [rules, setRules] = useState<AutoResponseRule[]>([
    {
      id: 1,
      name: "Marcar como Pago",
      keywords: ["já paguei", "paguei", "transferi", "depositar"],
      action: "mark_paid",
      actionValue: "",
      isActive: true,
      priority: 10,
    },
    {
      id: 2,
      name: "Oferecer Desconto",
      keywords: ["desconto", "promoção", "negociar"],
      action: "send_message",
      actionValue: "Posso oferecer um desconto de 10% se você pagar até amanhã!",
      isActive: true,
      priority: 8,
    },
    {
      id: 3,
      name: "Criar Tarefa",
      keywords: ["problemas", "erro", "não recebi"],
      action: "create_task",
      actionValue: "Investigar reclamação do cliente",
      isActive: true,
      priority: 9,
    },
  ]);

  const handleAddRule = async () => {
    if (!formData.name || !formData.keywords) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newRule: AutoResponseRule = {
        id: Math.max(...rules.map(r => r.id), 0) + 1,
        name: formData.name,
        keywords: formData.keywords.split(",").map(k => k.trim()),
        action: formData.action,
        actionValue: formData.actionValue,
        isActive: true,
        priority: formData.priority,
      };

      setRules([...rules, newRule]);
      setFormData({ name: "", keywords: "", action: "mark_paid", actionValue: "", priority: 5 });
      setShowForm(false);
      toast.success("Regra adicionada com sucesso!");
    } catch (error) {
      toast.error("Erro ao adicionar regra");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRule = (id: number) => {
    setRules(rules.filter(r => r.id !== id));
    toast.success("Regra removida com sucesso!");
  };

  const toggleRuleActive = (id: number) => {
    setRules(rules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      mark_paid: "Marcar como Pago",
      send_message: "Enviar Mensagem",
      create_task: "Criar Tarefa",
      escalate: "Escalar para Agente",
    };
    return labels[action] || action;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resposta Automática Inteligente</h1>
        <p className="text-muted-foreground mt-2">
          Configure regras para detectar palavras-chave e executar ações automaticamente
        </p>
      </div>

      <div className="grid gap-6">
        {/* Botão Adicionar Regra */}
        {!showForm && (
          <Button onClick={() => setShowForm(true)} size="lg" className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Nova Regra de Resposta
          </Button>
        )}

        {/* Formulário */}
        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle>Criar Nova Regra</CardTitle>
              <CardDescription>Configure uma regra para detectar palavras-chave e executar ações</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ruleName">Nome da Regra</Label>
                <Input
                  id="ruleName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Marcar como Pago"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="keywords">Palavras-Chave (separadas por vírgula)</Label>
                <Textarea
                  id="keywords"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="já paguei, paguei, transferi, depositar"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="action">Ação</Label>
                <Select value={formData.action} onValueChange={(value: any) => setFormData({ ...formData, action: value })}>
                  <SelectTrigger id="action">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mark_paid">Marcar como Pago</SelectItem>
                    <SelectItem value="send_message">Enviar Mensagem</SelectItem>
                    <SelectItem value="create_task">Criar Tarefa</SelectItem>
                    <SelectItem value="escalate">Escalar para Agente</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(formData.action === "send_message" || formData.action === "create_task") && (
                <div className="space-y-2">
                  <Label htmlFor="actionValue">
                    {formData.action === "send_message" ? "Mensagem a Enviar" : "Descrição da Tarefa"}
                  </Label>
                  <Textarea
                    id="actionValue"
                    value={formData.actionValue}
                    onChange={(e) => setFormData({ ...formData, actionValue: e.target.value })}
                    placeholder={formData.action === "send_message" ? "Digite a mensagem..." : "Digite a descrição..."}
                    rows={3}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade (1-10)</Label>
                <Input
                  id="priority"
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  min={1}
                  max={10}
                />
                <p className="text-sm text-muted-foreground">Regras com maior prioridade são executadas primeiro</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddRule} disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Adicionar Regra
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Lista de Regras */}
        <div className="space-y-3">
          {rules.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">Nenhuma regra criada ainda</p>
              </CardContent>
            </Card>
          ) : (
            rules.map((rule) => (
              <Card key={rule.id} className={!rule.isActive ? "opacity-50" : ""}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{rule.name}</h3>
                        {rule.isActive ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-gray-400" />
                        )}
                        <span className="text-xs bg-muted px-2 py-1 rounded">Prioridade: {rule.priority}</span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Palavras-chave:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {rule.keywords.map((keyword, idx) => (
                              <span key={idx} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-muted-foreground">Ação: {getActionLabel(rule.action)}</p>
                          {rule.actionValue && (
                            <p className="text-sm mt-1 italic">"{rule.actionValue}"</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRuleActive(rule.id)}
                      >
                        {rule.isActive ? "Desativar" : "Ativar"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRule(rule.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Dicas */}
        <Card>
          <CardHeader>
            <CardTitle>Como Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>🔍 O sistema monitora todas as mensagens recebidas</p>
            <p>🎯 Detecta palavras-chave em cada mensagem</p>
            <p>⚡ Executa a ação correspondente automaticamente</p>
            <p>📊 Registra todas as execuções para auditoria</p>
            <p>🔄 Aprende com o tempo para melhorar detecção</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
