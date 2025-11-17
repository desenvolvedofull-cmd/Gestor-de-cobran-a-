import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  CreditCard, Download, Eye, Filter, Loader2, AlertCircle, CheckCircle,
  Clock, X
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Input } from "@/components/ui/input";

type TransactionStatus = "succeeded" | "processing" | "requires_payment_method" | "canceled";

const statusConfig: Record<TransactionStatus, { color: string; label: string; icon: React.ReactNode }> = {
  succeeded: { color: "bg-green-900", label: "Concluído", icon: <CheckCircle className="h-4 w-4" /> },
  processing: { color: "bg-blue-900", label: "Processando", icon: <Clock className="h-4 w-4" /> },
  requires_payment_method: { color: "bg-yellow-900", label: "Aguardando Pagamento", icon: <AlertCircle className="h-4 w-4" /> },
  canceled: { color: "bg-red-900", label: "Cancelado", icon: <X className="h-4 w-4" /> },
};

export default function Transactions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<TransactionStatus | "all">("all");

  // Fetch payments
  const { data: payments = [], isLoading } = trpc.stripe.listPayments.useQuery();

  // Fetch subscriptions
  const { data: subscriptions = [] } = trpc.stripe.listSubscriptions.useQuery();

  // Filter transactions
  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.stripePaymentIntentId.includes(searchTerm);
    const matchesStatus = filterStatus === "all" || payment.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amount / 100);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-blue-500" />
          Histórico de Transações
        </h1>
        <p className="text-gray-400">Visualize todos os seus pagamentos e assinaturas</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">Total de Transações</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">{payments.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">Concluídas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">
              {payments.filter(p => p.status === "succeeded").length}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">Valor Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">
              {formatCurrency(payments.reduce((sum, p) => sum + p.amount, 0))}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-2">
                Buscar por ID
              </label>
              <Input
                placeholder="ID da transação..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-400 block mb-2">
                Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2"
              >
                <option value="all">Todos</option>
                <option value="succeeded">Concluído</option>
                <option value="processing">Processando</option>
                <option value="requires_payment_method">Aguardando Pagamento</option>
                <option value="canceled">Cancelado</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Pagamentos</CardTitle>
          <CardDescription className="text-gray-400">
            {filteredPayments.length} transação(ões) encontrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPayments.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">Nenhuma transação encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-700 hover:bg-gray-800/50">
                    <TableHead className="text-gray-400">ID da Transação</TableHead>
                    <TableHead className="text-gray-400">Valor</TableHead>
                    <TableHead className="text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-400">Data</TableHead>
                    <TableHead className="text-gray-400">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => {
                    const status = payment.status as TransactionStatus;
                    const config = statusConfig[status] || statusConfig.processing;
                    return (
                      <TableRow key={payment.id} className="border-gray-700 hover:bg-gray-700/50">
                        <TableCell className="text-gray-300 font-mono text-sm">
                          {payment.stripePaymentIntentId.substring(0, 20)}...
                        </TableCell>
                        <TableCell className="text-white font-semibold">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                        <TableCell>
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${config.color}`}>
                            {config.icon}
                            <span className="text-sm font-medium text-white">{config.label}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-400">
                          {formatDate(payment.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {payment.receiptUrl && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-600 text-gray-300 hover:bg-gray-700"
                                onClick={() => payment.receiptUrl && window.open(payment.receiptUrl, "_blank")}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-gray-600 text-gray-300 hover:bg-gray-700"
                              onClick={() => {
                                toast.info(`ID: ${payment.stripePaymentIntentId}`);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscriptions */}
      {subscriptions.length > 0 && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Assinaturas Ativas</CardTitle>
            <CardDescription className="text-gray-400">
              {subscriptions.filter(s => s.status === "active").length} assinatura(ões) ativa(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {subscriptions.map((subscription) => (
                <div
                  key={subscription.id}
                  className="p-4 bg-gray-700/50 rounded-lg flex items-center justify-between"
                >
                  <div>
                    <p className="text-white font-medium">
                      Assinatura #{subscription.stripeSubscriptionId.substring(0, 20)}
                    </p>
                    <p className="text-gray-400 text-sm">
                      Status: <span className="text-green-400 font-semibold">{subscription.status}</span>
                    </p>
                    {subscription.currentPeriodEnd && (
                      <p className="text-gray-400 text-sm">
                        Próxima renovação: {formatDate(subscription.currentPeriodEnd)}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      toast.info("Funcionalidade de cancelamento em desenvolvimento");
                    }}
                  >
                    Cancelar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
