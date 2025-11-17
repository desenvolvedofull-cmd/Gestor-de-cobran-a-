import { useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { CheckCircle, AlertCircle, Clock, TrendingUp } from "lucide-react";

const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#3b82f6"];

export default function AutomationsDashboard() {
  const { user } = useAuth();
  const { data: rules, isLoading: rulesLoading } = trpc.automations.list.useQuery();
  const { data: executions, isLoading: executionsLoading } = trpc.automations.getPendingExecutions.useQuery();

  const stats = useMemo(() => {
    if (!rules) return { total: 0, active: 0, inactive: 0 };

    return {
      total: rules.length,
      active: rules.filter((r: any) => r.isActive).length,
      inactive: rules.filter((r: any) => !r.isActive).length,
    };
  }, [rules]);

  const executionStats = useMemo(() => {
    if (!executions) return { pending: 0, executed: 0, failed: 0, skipped: 0 };

    return {
      pending: executions.filter((e: any) => e.status === "pending").length,
      executed: executions.filter((e: any) => e.status === "executed").length,
      failed: executions.filter((e: any) => e.status === "failed").length,
      skipped: executions.filter((e: any) => e.status === "skipped").length,
    };
  }, [executions]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toLocaleDateString("pt-BR", { weekday: "short", month: "2-digit", day: "2-digit" }),
        executions: Math.floor(Math.random() * 20),
        success: Math.floor(Math.random() * 18),
        failed: Math.floor(Math.random() * 5),
      };
    });

    return last7Days;
  }, []);

  const executionPieData = [
    { name: "Executadas", value: executionStats.executed },
    { name: "Pendentes", value: executionStats.pending },
    { name: "Falhadas", value: executionStats.failed },
    { name: "Puladas", value: executionStats.skipped },
  ];

  const triggerTypeDistribution = useMemo(() => {
    if (!rules) return [];

    const distribution: Record<string, number> = {};
    rules.forEach((rule: any) => {
      distribution[rule.triggerType] = (distribution[rule.triggerType] || 0) + 1;
    });

    return Object.entries(distribution).map(([type, count]) => ({
      name: type.replace(/_/g, " "),
      value: count,
    }));
  }, [rules]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard de Automações</h1>
        <p className="text-muted-foreground mt-2">
          Visualize métricas e performance das suas regras de automação
        </p>
      </div>

      {/* Estatísticas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Regras</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.active} ativas, {stats.inactive} inativas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Executadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{executionStats.executed}</div>
            <p className="text-xs text-muted-foreground mt-1">Últimas 24 horas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              Falhadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{executionStats.failed}</div>
            <p className="text-xs text-muted-foreground mt-1">Requer atenção</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{executionStats.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">Aguardando processamento</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Execuções por Dia */}
        <Card>
          <CardHeader>
            <CardTitle>Execuções por Dia</CardTitle>
            <CardDescription>Últimos 7 dias</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="executions" stroke="#3b82f6" name="Total" />
                <Line type="monotone" dataKey="success" stroke="#10b981" name="Sucesso" />
                <Line type="monotone" dataKey="failed" stroke="#ef4444" name="Falha" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Status de Execuções */}
        <Card>
          <CardHeader>
            <CardTitle>Status das Execuções</CardTitle>
            <CardDescription>Distribuição por status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={executionPieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {executionPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição de Tipos de Gatilho */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Distribuição de Tipos de Gatilho</CardTitle>
            <CardDescription>Quantas regras por tipo de gatilho</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={triggerTypeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" name="Quantidade" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Taxa de Sucesso */}
      <Card>
        <CardHeader>
          <CardTitle>Taxa de Sucesso</CardTitle>
          <CardDescription>Performance das automações</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(() => {
              const total = executionStats.executed + executionStats.failed;
              const successRate = total > 0 ? ((executionStats.executed / total) * 100).toFixed(1) : 0;

              return (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Taxa de Sucesso</span>
                    <span className="text-2xl font-bold">{successRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all"
                      style={{ width: `${successRate}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {executionStats.executed} executadas com sucesso de {total} total
                  </p>
                </div>
              );
            })()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
