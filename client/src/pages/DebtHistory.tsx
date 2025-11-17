import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Calendar, Download, Filter, Search } from "lucide-react";
import { useState } from "react";

/**
 * Página de Histórico de Cobranças
 * Exibe o histórico de todas as cobranças realizadas
 */
export default function DebtHistory() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");

  // Dados mock para demonstração
  const mockDebts = [
    {
      id: 1,
      customerName: "João Silva",
      amount: 500.00,
      status: "paid",
      dueDate: "2025-10-15",
      paidDate: "2025-10-14",
      description: "Serviço de consultoria",
    },
    {
      id: 2,
      customerName: "Maria Santos",
      amount: 1200.00,
      status: "paid",
      dueDate: "2025-09-20",
      paidDate: "2025-09-19",
      description: "Desenvolvimento de website",
    },
    {
      id: 3,
      customerName: "Pedro Costa",
      amount: 350.00,
      status: "overdue",
      dueDate: "2025-08-10",
      paidDate: null,
      description: "Manutenção de sistema",
    },
    {
      id: 4,
      customerName: "Ana Oliveira",
      amount: 750.00,
      status: "paid",
      dueDate: "2025-07-05",
      paidDate: "2025-07-05",
      description: "Treinamento de equipe",
    },
    {
      id: 5,
      customerName: "Carlos Mendes",
      amount: 900.00,
      status: "pending",
      dueDate: "2025-11-20",
      paidDate: null,
      description: "Consultoria estratégica",
    },
  ];

  // Filtrar dados
  const filteredDebts = mockDebts.filter((debt) => {
    const matchesSearch =
      debt.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      debt.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || debt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calcular estatísticas
  const totalDebts = filteredDebts.length;
  const paidAmount = filteredDebts
    .filter((d) => d.status === "paid")
    .reduce((sum, d) => sum + d.amount, 0);
  const pendingAmount = filteredDebts
    .filter((d) => d.status === "pending")
    .reduce((sum, d) => sum + d.amount, 0);
  const overdueAmount = filteredDebts
    .filter((d) => d.status === "overdue")
    .reduce((sum, d) => sum + d.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/10 text-green-400";
      case "pending":
        return "bg-yellow-500/10 text-yellow-400";
      case "overdue":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Pago";
      case "pending":
        return "Pendente";
      case "overdue":
        return "Atrasado";
      default:
        return status;
    }
  };

  const handleExport = () => {
    // Implementar exportação em CSV
    const csv = [
      ["Cliente", "Valor", "Status", "Data de Vencimento", "Data de Pagamento"],
      ...filteredDebts.map((d) => [
        d.customerName,
        `R$ ${d.amount.toFixed(2)}`,
        getStatusLabel(d.status),
        d.dueDate,
        d.paidDate || "-",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historico-cobracas-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Histórico de Cobranças</h1>
          <p className="text-gray-400 mt-1">Visualize e gerencie o histórico de todas as cobranças</p>
        </div>
        <Button onClick={handleExport} className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Download className="h-4 w-4" />
          Exportar CSV
        </Button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total de Cobranças</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{totalDebts}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-400">Valor Recebido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">R$ {paidAmount.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-400">Pendente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">R$ {pendingAmount.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-400">Atrasado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">R$ {overdueAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Busca */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Buscar por cliente ou descrição..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700 border-gray-600 text-white placeholder-gray-500"
              />
            </div>

            {/* Status */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="all">Todos os Status</SelectItem>
                <SelectItem value="paid">Pago</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="overdue">Atrasado</SelectItem>
              </SelectContent>
            </Select>

            {/* Data */}
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="all">Todos os Períodos</SelectItem>
                <SelectItem value="today">Hoje</SelectItem>
                <SelectItem value="week">Esta Semana</SelectItem>
                <SelectItem value="month">Este Mês</SelectItem>
                <SelectItem value="year">Este Ano</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Histórico */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white">Cobranças</CardTitle>
          <CardDescription className="text-gray-400">
            {filteredDebts.length} cobranças encontradas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredDebts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Nenhuma cobrança encontrada com os filtros selecionados.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Cliente</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Descrição</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-medium">Valor</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Vencimento</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Pagamento</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDebts.map((debt) => (
                    <tr key={debt.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                      <td className="py-3 px-4 text-white font-medium">{debt.customerName}</td>
                      <td className="py-3 px-4 text-gray-300">{debt.description}</td>
                      <td className="py-3 px-4 text-right text-white font-medium">
                        R$ {debt.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(debt.status)}`}>
                          {getStatusLabel(debt.status)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-300 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(debt.dueDate).toLocaleDateString("pt-BR")}
                      </td>
                      <td className="py-3 px-4 text-gray-300">
                        {debt.paidDate ? new Date(debt.paidDate).toLocaleDateString("pt-BR") : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
