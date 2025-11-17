import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, Target } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"];

export default function ConversionAnalytics() {
  const { user } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState("30");

  // Dados simulados para demonstração
  const conversionData = [
    { date: "01/11", sent: 150, paid: 45, rate: 30 },
    { date: "02/11", sent: 180, paid: 54, rate: 30 },
    { date: "03/11", sent: 165, paid: 57, rate: 34 },
    { date: "04/11", sent: 200, paid: 72, rate: 36 },
    { date: "05/11", sent: 190, paid: 76, rate: 40 },
    { date: "06/11", sent: 210, paid: 84, rate: 40 },
    { date: "07/11", sent: 225, paid: 99, rate: 44 },
  ];

  const templateComparison = [
    { name: "Cobrança Profissional", conversions: 45, revenue: 2250, roi: 180 },
    { name: "Cobrança Urgente", conversions: 38, revenue: 1900, roi: 152 },
    { name: "Aviso Preventivo", conversions: 28, revenue: 1400, roi: 112 },
    { name: "Oferta Negociação", conversions: 52, revenue: 2600, roi: 208 },
  ];

  const funnelData = [
    { stage: "Enviadas", value: 1200 },
    { stage: "Entregues", value: 1050 },
    { stage: "Lidas", value: 840 },
    { stage: "Respondidas", value: 420 },
    { stage: "Pagas", value: 336 },
  ];

  const stats = [
    {
      label: "Taxa de Conversão",
      value: "28%",
      change: "+4%",
      icon: Target,
      color: "text-blue-500",
    },
    {
      label: "Receita Total",
      value: "R$ 8.150",
      change: "+12%",
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      label: "ROI Médio",
      value: "165%",
      change: "+8%",
      icon: TrendingUp,
      color: "text-emerald-500",
    },
    {
      label: "Taxa de Entrega",
      value: "87%",
      change: "-2%",
      icon: TrendingDown,
      color: "text-amber-500",
    },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Análise de Conversão</h1>
            <p className="text-muted-foreground">
              Visualize o desempenho das suas campanhas de cobrança
            </p>
          </div>
          <Button>Exportar Relatório</Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <p className={`text-xs ${stat.change.startsWith("+") ? "text-green-500" : "text-red-500"}`}>
                    {stat.change} em relação ao mês anterior
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tendência de Conversão */}
          <Card>
            <CardHeader>
              <CardTitle>Tendência de Conversão</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sent" stroke="#3b82f6" name="Enviadas" />
                  <Line type="monotone" dataKey="paid" stroke="#10b981" name="Pagas" />
                  <Line type="monotone" dataKey="rate" stroke="#f59e0b" name="Taxa %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Comparação de Templates */}
          <Card>
            <CardHeader>
              <CardTitle>Performance por Template</CardTitle>
              <CardDescription>Conversões e ROI</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={templateComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="conversions" fill="#3b82f6" name="Conversões" />
                  <Bar dataKey="roi" fill="#10b981" name="ROI %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Funil de Vendas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Funil de Vendas</CardTitle>
              <CardDescription>Jornada do cliente até o pagamento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {funnelData.map((item, index) => {
                  const percentage = (item.value / funnelData[0].value) * 100;
                  return (
                    <div key={item.stage}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-foreground">{item.stage}</span>
                        <span className="text-sm text-muted-foreground">{item.value} ({percentage.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-8 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full flex items-center justify-center text-white text-xs font-semibold"
                          style={{ width: `${percentage}%` }}
                        >
                          {percentage > 10 && `${percentage.toFixed(0)}%`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Distribuição de Receita */}
          <Card>
            <CardHeader>
              <CardTitle>Receita por Template</CardTitle>
              <CardDescription>Distribuição percentual</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={templateComparison}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {templateComparison.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Detalhes */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhes de Performance</CardTitle>
            <CardDescription>Métricas detalhadas por template</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Template</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Enviadas</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Entregues</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Taxa Entrega</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Conversões</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Taxa Conversão</th>
                    <th className="text-right py-3 px-4 font-semibold text-foreground">Receita</th>
                  </tr>
                </thead>
                <tbody>
                  {templateComparison.map((template) => (
                    <tr key={template.name} className="border-b border-border hover:bg-muted transition-colors">
                      <td className="py-3 px-4 text-foreground">{template.name}</td>
                      <td className="text-right py-3 px-4 text-muted-foreground">450</td>
                      <td className="text-right py-3 px-4 text-muted-foreground">380</td>
                      <td className="text-right py-3 px-4 text-muted-foreground">84%</td>
                      <td className="text-right py-3 px-4 font-semibold text-foreground">{template.conversions}</td>
                      <td className="text-right py-3 px-4 text-emerald-500 font-semibold">{((template.conversions / 450) * 100).toFixed(1)}%</td>
                      <td className="text-right py-3 px-4 font-semibold text-foreground">R$ {template.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
