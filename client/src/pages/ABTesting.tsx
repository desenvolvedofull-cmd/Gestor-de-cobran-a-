import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Plus, Zap, TrendingUp, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ABTesting() {
  const { user } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [testName, setTestName] = useState("");
  const [testDescription, setTestDescription] = useState("");
  const [templateA, setTemplateA] = useState("");
  const [templateB, setTemplateB] = useState("");
  const [splitPercentage, setSplitPercentage] = useState("50");

  // Dados simulados para demonstração
  const activeTests = [
    {
      id: 1,
      name: "Cobrança Profissional vs Urgente",
      status: "running",
      templateA: "Cobrança Profissional",
      templateB: "Cobrança Urgente",
      splitA: 50,
      splitB: 50,
      metricsA: {
        sent: 450,
        paid: 135,
        revenue: 6750,
        conversionRate: 30,
      },
      metricsB: {
        sent: 450,
        paid: 144,
        revenue: 7200,
        conversionRate: 32,
      },
      confidence: 72,
      pValue: 0.08,
      startDate: "2025-11-01",
    },
    {
      id: 2,
      name: "Aviso Preventivo vs Oferta",
      status: "running",
      templateA: "Aviso de Vencimento",
      templateB: "Oferta de Negociação",
      splitA: 50,
      splitB: 50,
      metricsA: {
        sent: 350,
        paid: 98,
        revenue: 4900,
        conversionRate: 28,
      },
      metricsB: {
        sent: 350,
        paid: 182,
        revenue: 9100,
        conversionRate: 52,
      },
      confidence: 95,
      pValue: 0.001,
      startDate: "2025-11-03",
    },
  ];

  const completedTests = [
    {
      id: 3,
      name: "Confirmação vs Agradecimento",
      status: "completed",
      winner: "Confirmação",
      winnerMetrics: {
        conversionRate: 45,
        revenue: 4500,
      },
      loserMetrics: {
        conversionRate: 38,
        revenue: 3800,
      },
      improvement: "18%",
      endDate: "2025-10-28",
    },
  ];

  const handleCreateTest = () => {
    if (!testName || !templateA || !templateB) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    toast.success("Teste A/B criado com sucesso!");
    setOpenDialog(false);
    setTestName("");
    setTestDescription("");
    setTemplateA("");
    setTemplateB("");
    setSplitPercentage("50");
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">A/B Testing</h1>
            <p className="text-muted-foreground">
              Compare o desempenho de diferentes templates
            </p>
          </div>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Novo Teste
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Criar Novo Teste A/B</DialogTitle>
                <DialogDescription>
                  Configure um novo teste para comparar dois templates
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="testName">Nome do Teste</Label>
                  <Input
                    id="testName"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    placeholder="Ex: Cobrança Profissional vs Urgente"
                  />
                </div>

                <div>
                  <Label htmlFor="testDescription">Descrição (Opcional)</Label>
                  <Textarea
                    id="testDescription"
                    value={testDescription}
                    onChange={(e) => setTestDescription(e.target.value)}
                    placeholder="Descreva o objetivo do teste"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="templateA">Template A</Label>
                    <Select value={templateA} onValueChange={setTemplateA}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="profissional">Cobrança Profissional</SelectItem>
                        <SelectItem value="urgente">Cobrança Urgente</SelectItem>
                        <SelectItem value="preventivo">Aviso Preventivo</SelectItem>
                        <SelectItem value="negociacao">Oferta Negociação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="templateB">Template B</Label>
                    <Select value={templateB} onValueChange={setTemplateB}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="profissional">Cobrança Profissional</SelectItem>
                        <SelectItem value="urgente">Cobrança Urgente</SelectItem>
                        <SelectItem value="preventivo">Aviso Preventivo</SelectItem>
                        <SelectItem value="negociacao">Oferta Negociação</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="splitPercentage">Distribuição de Tráfego (Template A)</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="splitPercentage"
                      type="range"
                      min="1"
                      max="99"
                      value={splitPercentage}
                      onChange={(e) => setSplitPercentage(e.target.value)}
                      className="flex-1"
                    />
                    <span className="text-sm font-semibold text-foreground w-16">
                      {splitPercentage}% / {100 - parseInt(splitPercentage)}%
                    </span>
                  </div>
                </div>

                <Button onClick={handleCreateTest} className="w-full">
                  Criar Teste
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Testes Ativos */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Testes em Andamento</h2>
          {activeTests.map((test) => (
            <Card key={test.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-amber-500" />
                      {test.name}
                    </CardTitle>
                    <CardDescription>
                      Iniciado em {test.startDate}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-foreground">
                      Confiança: {test.confidence}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      p-value: {test.pValue.toFixed(3)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Template A */}
                  <div className="border border-border rounded-lg p-4">
                    <h3 className="font-semibold text-foreground mb-4">
                      Template A: {test.templateA}
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Enviadas:</span>
                        <span className="font-semibold text-foreground">{test.metricsA.sent}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Pagas:</span>
                        <span className="font-semibold text-foreground">{test.metricsA.paid}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Taxa Conversão:</span>
                        <span className="font-semibold text-blue-500">{test.metricsA.conversionRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Receita:</span>
                        <span className="font-semibold text-foreground">R$ {test.metricsA.revenue}</span>
                      </div>
                    </div>
                  </div>

                  {/* Template B */}
                  <div className="border border-border rounded-lg p-4">
                    <h3 className="font-semibold text-foreground mb-4">
                      Template B: {test.templateB}
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Enviadas:</span>
                        <span className="font-semibold text-foreground">{test.metricsB.sent}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Pagas:</span>
                        <span className="font-semibold text-foreground">{test.metricsB.paid}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Taxa Conversão:</span>
                        <span className={`font-semibold ${test.metricsB.conversionRate > test.metricsA.conversionRate ? "text-emerald-500" : "text-red-500"}`}>
                          {test.metricsB.conversionRate}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Receita:</span>
                        <span className="font-semibold text-foreground">R$ {test.metricsB.revenue}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button variant="outline" className="flex-1">Pausar Teste</Button>
                  <Button variant="outline" className="flex-1">Finalizar Teste</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Testes Completados */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Testes Completados</h2>
          {completedTests.map((test) => (
            <Card key={test.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      {test.name}
                    </CardTitle>
                    <CardDescription>
                      Finalizado em {test.endDate}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold text-emerald-500">
                      Melhoria: {test.improvement}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="border border-border rounded-lg p-4 bg-emerald-50 dark:bg-emerald-950">
                    <h3 className="font-semibold text-emerald-700 dark:text-emerald-300 mb-4">
                      🏆 Vencedor: {test.winner}
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Taxa Conversão:</span>
                        <span className="font-semibold text-foreground">{test.winnerMetrics.conversionRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Receita:</span>
                        <span className="font-semibold text-foreground">R$ {test.winnerMetrics.revenue}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-border rounded-lg p-4">
                    <h3 className="font-semibold text-muted-foreground mb-4">
                      Perdedor
                    </h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Taxa Conversão:</span>
                        <span className="font-semibold text-foreground">{test.loserMetrics.conversionRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Receita:</span>
                        <span className="font-semibold text-foreground">R$ {test.loserMetrics.revenue}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-border rounded-lg p-4">
                    <h3 className="font-semibold text-foreground mb-4">Recomendação</h3>
                    <p className="text-sm text-muted-foreground">
                      Use o template vencedor para aumentar suas conversões em {test.improvement}.
                    </p>
                    <Button className="w-full mt-4" size="sm">
                      Aplicar Vencedor
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
