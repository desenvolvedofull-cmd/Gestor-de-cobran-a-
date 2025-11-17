import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CreditCard, Download, Filter, Search } from "lucide-react";
import { toast } from "sonner";

interface Payment {
  id: string;
  date: Date;
  description: string;
  amount: number;
  currency: string;
  status: "succeeded" | "pending" | "failed";
  type: "subscription" | "one_time" | "credit";
  invoiceUrl?: string;
}

const MOCK_PAYMENTS: Payment[] = [
  {
    id: "pi_1234567890",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    description: "Plano Profissional - Mensal",
    amount: 79.99,
    currency: "USD",
    status: "succeeded",
    type: "subscription",
    invoiceUrl: "#",
  },
  {
    id: "pi_0987654321",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
    description: "500 Créditos",
    amount: 39.99,
    currency: "USD",
    status: "succeeded",
    type: "credit",
    invoiceUrl: "#",
  },
  {
    id: "pi_1111111111",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    description: "Plano Profissional - Mensal",
    amount: 79.99,
    currency: "USD",
    status: "succeeded",
    type: "subscription",
    invoiceUrl: "#",
  },
  {
    id: "pi_2222222222",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35),
    description: "100 Créditos",
    amount: 9.99,
    currency: "USD",
    status: "succeeded",
    type: "credit",
    invoiceUrl: "#",
  },
  {
    id: "pi_3333333333",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    description: "Plano Básico - Mensal",
    amount: 29.99,
    currency: "USD",
    status: "succeeded",
    type: "subscription",
    invoiceUrl: "#",
  },
];

export default function Payments() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "subscription" | "credit">("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "succeeded" | "pending" | "failed">("all");

  const filteredPayments = MOCK_PAYMENTS.filter((payment) => {
    const matchesSearch =
      payment.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.id.includes(searchTerm);
    const matchesType = filterType === "all" || payment.type === filterType;
    const matchesStatus = filterStatus === "all" || payment.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalSpent = filteredPayments.reduce((sum, p) => sum + p.amount, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "succeeded":
        return "bg-green-900/30 text-green-400 border-green-700";
      case "pending":
        return "bg-yellow-900/30 text-yellow-400 border-yellow-700";
      case "failed":
        return "bg-red-900/30 text-red-400 border-red-700";
      default:
        return "bg-gray-700 text-gray-300";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "subscription":
        return "🔄";
      case "credit":
        return "⭐";
      default:
        return "💳";
    }
  };

  const handleDownloadInvoice = (invoiceUrl: string) => {
    toast.success("Invoice baixado com sucesso!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Histórico de Pagamentos</h1>
        <p className="text-gray-400 mt-2">Visualize e gerencie todos os seus pagamentos</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Gasto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">
              ${totalSpent.toFixed(2)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {filteredPayments.length} transações
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Assinaturas Ativas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">1</div>
            <p className="text-xs text-gray-500 mt-1">Próximo pagamento em 25 dias</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Créditos Disponíveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">850</div>
            <p className="text-xs text-gray-500 mt-1">Suficiente para 42 dias</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-400 block mb-2">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                <Input
                  placeholder="ID ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-2">Tipo</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              >
                <option value="all">Todos</option>
                <option value="subscription">Assinaturas</option>
                <option value="credit">Créditos</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-400 block mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              >
                <option value="all">Todos</option>
                <option value="succeeded">Concluído</option>
                <option value="pending">Pendente</option>
                <option value="failed">Falhou</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Transações</CardTitle>
          <CardDescription className="text-gray-400">
            {filteredPayments.length} transações encontradas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Data</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Descrição</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Tipo</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Valor</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">Status</th>
                  <th className="text-center py-3 px-4 text-gray-400 font-medium">Ação</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-700 hover:bg-gray-700/50">
                      <td className="py-3 px-4 text-white">
                        {payment.date.toLocaleDateString("pt-BR")}
                      </td>
                      <td className="py-3 px-4 text-gray-300">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getTypeIcon(payment.type)}</span>
                          {payment.description}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-300">
                        <Badge variant="outline" className="capitalize">
                          {payment.type === "subscription" ? "Assinatura" : "Crédito"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right text-white font-medium">
                        ${payment.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge className={getStatusColor(payment.status)}>
                          {payment.status === "succeeded" && "Concluído"}
                          {payment.status === "pending" && "Pendente"}
                          {payment.status === "failed" && "Falhou"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {payment.status === "succeeded" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownloadInvoice(payment.invoiceUrl || "")}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">
                      Nenhuma transação encontrada
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="bg-blue-900/20 border-blue-700">
        <CardHeader>
          <CardTitle className="text-blue-300">Precisa de ajuda?</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-200">
          <p className="mb-4">
            Se você tiver dúvidas sobre seus pagamentos ou precisar de uma fatura, entre em contato com nosso suporte.
          </p>
          <Button variant="outline" className="border-blue-700 text-blue-300 hover:bg-blue-900/50">
            Contatar Suporte
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
