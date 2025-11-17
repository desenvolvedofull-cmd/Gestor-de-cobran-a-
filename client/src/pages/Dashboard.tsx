import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from "recharts";
import { DollarSign, Users, FileText, AlertCircle, TrendingUp, TrendingDown, Phone, MessageSquare, Calendar, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import NotificationsWidget from "@/components/NotificationsWidget";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: summary, isLoading } = trpc.reports.summary.useQuery();

  if (isLoading || !summary) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const debtStatusData = [
    { name: "Abertos", value: summary.debtsByStatus.open, fill: "#3B82F6" },
    { name: "Negociando", value: summary.debtsByStatus.negotiating, fill: "#F59E0B" },
    { name: "Pagos", value: summary.debtsByStatus.paid, fill: "#10B981" },
    { name: "Atrasados", value: summary.debtsByStatus.overdue, fill: "#EF4444" },
    { name: "Cancelados", value: summary.debtsByStatus.cancelled, fill: "#6B7280" },
  ];

  const amountData = [
    { name: "Total", value: summary.totalDebtAmount / 100 },
    { name: "Pago", value: summary.paidAmount / 100 },
    { name: "Atrasado", value: summary.overdueAmount / 100 },
    { name: "Aberto", value: summary.openAmount / 100 },
  ];

  const timelineData = [
    { month: "Jan", debts: 12, paid: 8, overdue: 2 },
    { month: "Fev", debts: 19, paid: 14, overdue: 3 },
    { month: "Mar", debts: 15, paid: 12, overdue: 2 },
    { month: "Abr", debts: 22, paid: 18, overdue: 3 },
    { month: "Mai", debts: 25, paid: 20, overdue: 4 },
    { month: "Jun", debts: 28, paid: 23, overdue: 3 },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const conversionRate = summary.totalDebts > 0 
    ? ((summary.debtsByStatus.paid / summary.totalDebts) * 100).toFixed(1)
    : 0;

  const overdueRate = summary.totalDebts > 0
    ? ((summary.debtsByStatus.overdue / summary.totalDebts) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-2">Bem-vindo de volta, {user?.name || "Usuário"}!</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setLocation("/customers")} className="bg-blue-600 hover:bg-blue-700">
            <Users className="h-4 w-4 mr-2" />
            Novo Cliente
          </Button>
          <Button onClick={() => setLocation("/debts")} variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">
            <FileText className="h-4 w-4 mr-2" />
            Nova Dívida
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700 hover:border-blue-500 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Total de Clientes</CardTitle>
            <Users className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{summary.totalCustomers}</div>
            <p className="text-xs text-gray-400 mt-1">Clientes cadastrados</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-green-500 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Dívidas Totais</CardTitle>
            <FileText className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{summary.totalDebts}</div>
            <p className="text-xs text-gray-400 mt-1">Registros ativos</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-yellow-500 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Valor Total</CardTitle>
            <DollarSign className="h-5 w-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{formatCurrency(summary.totalDebtAmount / 100)}</div>
            <p className="text-xs text-gray-400 mt-1">Em cobranças</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-red-500 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-300">Atrasados</CardTitle>
            <AlertCircle className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{summary.debtsByStatus.overdue}</div>
            <p className="text-xs text-gray-400 mt-1">{overdueRate}% do total</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Taxa de Conversão
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{conversionRate}%</div>
            <p className="text-xs text-gray-400 mt-2">{summary.debtsByStatus.paid} de {summary.totalDebts} dívidas pagas</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-500" />
              Taxa de Atraso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{overdueRate}%</div>
            <p className="text-xs text-gray-400 mt-2">{summary.debtsByStatus.overdue} dívidas vencidas</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-500" />
              Valor Recuperado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{formatCurrency(summary.paidAmount / 100)}</div>
            <p className="text-xs text-gray-400 mt-2">Já recebido</p>
          </CardContent>
        </Card>
      </div>

      {/* Notifications Widget */}
      <NotificationsWidget />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Distribuição de Dívidas</CardTitle>
            <CardDescription className="text-gray-400">Por status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={debtStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {debtStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #374151", color: "#fff" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Valor por Status</CardTitle>
            <CardDescription className="text-gray-400">Distribuição de valores</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={amountData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #374151", color: "#fff" }} />
                <Bar dataKey="value" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Timeline Chart */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Tendência de Cobranças</CardTitle>
          <CardDescription className="text-gray-400">Últimos 6 meses</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="colorDebts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #374151", color: "#fff" }} />
              <Legend />
              <Area type="monotone" dataKey="debts" stroke="#3B82F6" fillOpacity={1} fill="url(#colorDebts)" name="Dívidas" />
              <Area type="monotone" dataKey="paid" stroke="#10B981" fillOpacity={1} fill="url(#colorPaid)" name="Pagas" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700 hover:border-blue-500 transition-colors cursor-pointer" onClick={() => setLocation("/customers")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              Gerenciar Clientes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-400">Adicionar, editar ou remover clientes</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-green-500 transition-colors cursor-pointer" onClick={() => setLocation("/debts")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <FileText className="h-4 w-4 text-green-500" />
              Registrar Dívidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-400">Criar novas dívidas e gerenciar</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-yellow-500 transition-colors cursor-pointer" onClick={() => setLocation("/schedule-sms")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-yellow-500" />
              Agendar Mensagens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-400">Automatizar envios de cobranças</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700 hover:border-purple-500 transition-colors cursor-pointer" onClick={() => setLocation("/reports")}>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              Ver Relatórios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-400">Análises detalhadas e insights</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
