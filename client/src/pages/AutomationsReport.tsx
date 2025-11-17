import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Calendar, Download, TrendingUp, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";

export default function AutomationsReport() {
  const { user } = useAuth();
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState("7days");

  // Buscar regras de automação
  const { data: rules = [] } = trpc.automations.list.useQuery(undefined, {
    enabled: !!user,
  });

  // Buscar métricas de automação
  const { data: metrics = [] } = trpc.automations.getMetrics.useQuery(undefined, {
    enabled: !!user,
  });

  // Buscar execuções para gráfico de tendência
  const { data: executions = [] } = trpc.automations.getExecutions.useQuery(undefined, {
    enabled: !!user,
  });

  // Calcular dados para gráficos
  const selectedRule = selectedRuleId ? rules.find((r) => r.id === selectedRuleId) : null;
  const selectedMetric = selectedRuleId ? metrics.find((m) => m.automationRuleId === selectedRuleId) : null;

  // Dados para gráfico de taxa de sucesso por regra
  const successRateData = metrics.map((m) => ({
    name: rules.find((r) => r.id === m.automationRuleId)?.name || "Desconhecida",
    successRate: m.successRate || 0,
    failureRate: 100 - (m.successRate || 0),
  }));

  // Dados para gráfico de execuções por dia
  const executionsByDay = executions.reduce((acc: any[], exec) => {
    const date = new Date(exec.createdAt).toLocaleDateString("pt-BR");
    const existing = acc.find((d) => d.date === date);
    if (existing) {
      existing.total += 1;
      if (exec.status === "executed") existing.success += 1;
      if (exec.status === "failed") existing.failed += 1;
    } else {
      acc.push({
        date,
        total: 1,
        success: exec.status === "executed" ? 1 : 0,
        failed: exec.status === "failed" ? 1 : 0,
      });
    }
    return acc;
  }, []);

  // Dados para gráfico de distribuição de status
  const statusDistribution = [
    {
      name: "Executadas",
      value: metrics.reduce((sum, m) => sum + (m.successfulExecutions || 0), 0),
      color: "#10b981",
    },
    {
      name: "Falhadas",
      value: metrics.reduce((sum, m) => sum + (m.failedExecutions || 0), 0),
      color: "#ef4444",
    },
    {
      name: "Puladas",
      value: metrics.reduce((sum, m) => sum + (m.skippedExecutions || 0), 0),
      color: "#f59e0b",
    },
  ];

  // Calcular estatísticas gerais
  const totalExecutions = metrics.reduce((sum, m) => sum + (m.totalExecutions || 0), 0);
  const totalSuccessful = metrics.reduce((sum, m) => sum + (m.successfulExecutions || 0), 0);
  const totalFailed = metrics.reduce((sum, m) => sum + (m.failedExecutions || 0), 0);
  const overallSuccessRate = totalExecutions > 0 ? Math.round((totalSuccessful / totalExecutions) * 100) : 0;

  // Recomendações baseadas em performance
  const recommendations = [
    ...(overallSuccessRate < 80 ? [
      {
        severity: "high",
        title: "Taxa de sucesso baixa",
        description: `Sua taxa de sucesso geral é ${overallSuccessRate}%. Considere revisar as regras com menor taxa de sucesso.`,
      },
    ] : []),
    ...(totalFailed > totalSuccessful ? [
      {
        severity: "high",
        title: "Mais falhas que sucessos",
        description: "Você tem mais execuções falhadas que bem-sucedidas. Verifique a configuração das suas regras.",
      },
    ] : []),
    ...(rules.filter((r) => !r.isActive).length > 0 ? [
      {
        severity: "medium",
        title: "Regras inativas",
        description: `Você tem ${rules.filter((r) => !r.isActive).length} regra(s) inativa(s). Considere ativá-las se necessário.`,
      },
    ] : []),
  ];

  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      overallMetrics: {
        totalExecutions,
        totalSuccessful,
        totalFailed,
        successRate: overallSuccessRate,
      },
      ruleMetrics: metrics.map((m) => ({
        ruleName: rules.find((r) => r.id === m.automationRuleId)?.name,
        ...m,
      })),
      recommendations,
    };

    const csv = [
      ["Relatório de Performance de Automações"],
      ["Gerado em:", new Date().toLocaleString("pt-BR")],
      [],
      ["Métrica", "Valor"],
      ["Total de Execuções", totalExecutions],
      ["Execuções Bem-sucedidas", totalSuccessful],
      ["Execuções Falhadas", totalFailed],
      ["Taxa de Sucesso", `${overallSuccessRate}%`],
      [],
      ["Regra", "Total", "Sucesso", "Falha", "Taxa de Sucesso"],
      ...metrics.map((m) => [
        rules.find((r) => r.id === m.automationRuleId)?.name || "Desconhecida",
        m.totalExecutions,
        m.successfulExecutions,
        m.failedExecutions,
        `${m.successRate}%`,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-automacoes-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Relatório de Performance</h1>
            <p className="text-muted-foreground">Análise detalhada de execução de automações</p>
          </div>
          <Button onClick={handleExportReport} className="gap-2">
            <Download className="w-4 h-4" />
            Exportar CSV
          </Button>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-foreground">Regra de Automação</label>
              <Select value={selectedRuleId?.toString() || "all"} onValueChange={(v) => setSelectedRuleId(v === "all" ? null : parseInt(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as regras" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as regras</SelectItem>
                  {rules.map((rule) => (
                    <SelectItem key={rule.id} value={rule.id.toString()}>
                      {rule.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-foreground">Período</label>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Últimos 7 dias</SelectItem>
                  <SelectItem value="30days">Últimos 30 dias</SelectItem>
                  <SelectItem value="90days">Últimos 90 dias</SelectItem>
                  <SelectItem value="all">Todos os períodos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Estatísticas Gerais */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de Execuções</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{totalExecutions}</div>
              <p className="text-xs text-muted-foreground">Todas as automações</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                Bem-sucedidas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{totalSuccessful}</div>
              <p className="text-xs text-muted-foreground">{Math.round((totalSuccessful / totalExecutions) * 100) || 0}% de sucesso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" />
                Falhadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{totalFailed}</div>
              <p className="text-xs text-muted-foreground">{Math.round((totalFailed / totalExecutions) * 100) || 0}% de falha</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Taxa Geral
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">{overallSuccessRate}%</div>
              <p className="text-xs text-muted-foreground">Taxa de sucesso geral</p>
            </CardContent>
          </Card>
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Taxa de Sucesso por Regra */}
          <Card>
            <CardHeader>
              <CardTitle>Taxa de Sucesso por Regra</CardTitle>
              <CardDescription>Comparação de performance entre regras</CardDescription>
            </CardHeader>
            <CardContent>
              {successRateData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={successRateData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="successRate" fill="#10b981" name="Taxa de Sucesso (%)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gráfico de Distribuição de Status */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Status</CardTitle>
              <CardDescription>Execuções por status</CardDescription>
            </CardHeader>
            <CardContent>
              {statusDistribution.some((s) => s.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gráfico de Execuções por Dia */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Execuções por Dia</CardTitle>
              <CardDescription>Tendência de execuções nos últimos dias</CardDescription>
            </CardHeader>
            <CardContent>
              {executionsByDay.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={executionsByDay}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="total" stroke="#3b82f6" name="Total" />
                    <Line type="monotone" dataKey="success" stroke="#10b981" name="Sucesso" />
                    <Line type="monotone" dataKey="failed" stroke="#ef4444" name="Falha" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem dados disponíveis
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recomendações */}
        {recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Recomendações de Otimização
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border ${
                    rec.severity === "high"
                      ? "border-red-200 bg-red-50"
                      : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <h4 className={`font-semibold ${rec.severity === "high" ? "text-red-900" : "text-amber-900"}`}>
                    {rec.title}
                  </h4>
                  <p className={`text-sm mt-1 ${rec.severity === "high" ? "text-red-800" : "text-amber-800"}`}>
                    {rec.description}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Tabela de Detalhes por Regra */}
        {metrics.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Detalhes por Regra</CardTitle>
              <CardDescription>Estatísticas detalhadas de cada regra de automação</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-border">
                    <tr>
                      <th className="text-left py-2 px-4 font-semibold text-foreground">Regra</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Total</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Sucesso</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Falha</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Pulada</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Taxa (%)</th>
                      <th className="text-center py-2 px-4 font-semibold text-foreground">Tempo Médio (ms)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {metrics.map((metric) => {
                      const rule = rules.find((r) => r.id === metric.automationRuleId);
                      return (
                        <tr key={metric.id} className="hover:bg-muted/50">
                          <td className="py-2 px-4 text-foreground font-medium">{rule?.name || "Desconhecida"}</td>
                          <td className="py-2 px-4 text-center text-foreground">{metric.totalExecutions}</td>
                          <td className="py-2 px-4 text-center text-green-600 font-semibold">
                            {metric.successfulExecutions}
                          </td>
                          <td className="py-2 px-4 text-center text-red-600 font-semibold">
                            {metric.failedExecutions}
                          </td>
                          <td className="py-2 px-4 text-center text-amber-600 font-semibold">
                            {metric.skippedExecutions}
                          </td>
                          <td className="py-2 px-4 text-center text-blue-600 font-semibold">
                            {metric.successRate}%
                          </td>
                          <td className="py-2 px-4 text-center text-foreground">
                            {metric.averageExecutionTime}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
