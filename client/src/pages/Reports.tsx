import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download, Filter } from "lucide-react";
import { toast } from "sonner";

const MONTHLY_DATA = [
  { mes: "Jan", cobrado: 8000, pendente: 12000, atrasado: 2000 },
  { mes: "Fev", cobrado: 9500, pendente: 10500, atrasado: 3000 },
  { mes: "Mar", cobrado: 11200, pendente: 8800, atrasado: 2500 },
  { mes: "Abr", cobrado: 13500, pendente: 6500, atrasado: 1800 },
  { mes: "Mai", cobrado: 15800, pendente: 4200, atrasado: 1200 },
  { mes: "Jun", cobrado: 18200, pendente: 2800, atrasado: 800 },
];

const CUSTOMER_PERFORMANCE = [
  { nome: "João Silva", cobrado: 3500, pendente: 1500 },
  { nome: "Maria Santos", cobrado: 2800, pendente: 2200 },
  { nome: "Pedro Costa", cobrado: 4200, pendente: 800 },
  { nome: "Ana Oliveira", cobrado: 3100, pendente: 1900 },
  { nome: "Carlos Souza", cobrado: 2900, pendente: 2600 },
];

const STATUS_DISTRIBUTION = [
  { name: "Pago", value: 45, fill: "#22c55e" },
  { name: "Pendente", value: 35, fill: "#f59e0b" },
  { name: "Atrasado", value: 15, fill: "#ef4444" },
  { name: "Negociando", value: 5, fill: "#3b82f6" },
];

export default function Reports() {
  const [dateRange, setDateRange] = useState("mes");

  const handleExport = (format: "pdf" | "excel") => {
    toast.success(`Relatório exportado em ${format.toUpperCase()}!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Relatórios</h1>
          <p className="text-gray-400 mt-2">Análises detalhadas e insights sobre suas cobranças</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-gray-700 text-gray-300 hover:bg-gray-800">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          <Button
            onClick={() => handleExport("pdf")}
            className="bg-red-600 hover:bg-red-700"
          >
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button
            onClick={() => handleExport("excel")}
            className="bg-green-600 hover:bg-green-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Cobrado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-400">R$ 68.200</div>
            <p className="text-xs text-gray-500 mt-1">+12% vs mês anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Pendente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-400">R$ 36.800</div>
            <p className="text-xs text-gray-500 mt-1">-8% vs mês anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Atrasado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">R$ 10.300</div>
            <p className="text-xs text-gray-500 mt-1">-5% vs mês anterior</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Taxa de Conversão</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-400">64.9%</div>
            <p className="text-xs text-gray-500 mt-1">+3% vs mês anterior</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendência Mensal */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Tendência Mensal</CardTitle>
            <CardDescription className="text-gray-400">Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="mes" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
                <Legend />
                <Bar dataKey="cobrado" fill="#22c55e" name="Cobrado" />
                <Bar dataKey="pendente" fill="#f59e0b" name="Pendente" />
                <Bar dataKey="atrasado" fill="#ef4444" name="Atrasado" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribuição de Status */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Distribuição de Status</CardTitle>
            <CardDescription className="text-gray-400">Proporção de cobranças</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={STATUS_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {STATUS_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance por Cliente */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Performance por Cliente</CardTitle>
          <CardDescription className="text-gray-400">Top 5 clientes</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={CUSTOMER_PERFORMANCE}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="nome" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151" }} />
              <Legend />
              <Bar dataKey="cobrado" fill="#22c55e" name="Cobrado" />
              <Bar dataKey="pendente" fill="#f59e0b" name="Pendente" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
