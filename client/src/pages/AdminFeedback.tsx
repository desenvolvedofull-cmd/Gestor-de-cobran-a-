import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { MessageSquare, Send, CheckCircle, AlertCircle, Clock, Eye } from "lucide-react";

export default function AdminFeedback() {
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
  const [responseMessage, setResponseMessage] = useState("");
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);

  const { data: allFeedbacks, isLoading } = trpc.feedback.listAll.useQuery();
  const { data: newCount } = trpc.feedback.getNewCount.useQuery();
  const { data: responses } = trpc.feedback.listResponses.useQuery(
    { feedbackId: selectedFeedback?.id || 0 },
    { enabled: !!selectedFeedback }
  );

  const createResponseMutation = trpc.feedback.createResponse.useMutation();
  const updateStatusMutation = trpc.feedback.updateStatus.useMutation();

  const handleSubmitResponse = async () => {
    if (!responseMessage.trim() || !selectedFeedback) return;

    setIsSubmittingResponse(true);
    try {
      await createResponseMutation.mutateAsync({
        feedbackId: selectedFeedback.id,
        message: responseMessage,
        isInternal: false,
        adminId: 1, // TODO: Get actual admin ID from context
      });

      toast.success("Resposta enviada com sucesso!");
      setResponseMessage("");
    } catch (error) {
      toast.error("Erro ao enviar resposta");
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  const handleUpdateStatus = async (feedbackId: number, status: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        id: feedbackId,
        status: status as any,
      });
      toast.success("Status atualizado com sucesso!");
    } catch (error) {
      toast.error("Erro ao atualizar status");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge className="bg-blue-600">Novo</Badge>;
      case "read":
        return <Badge className="bg-yellow-600">Lido</Badge>;
      case "in_progress":
        return <Badge className="bg-purple-600">Em Progresso</Badge>;
      case "resolved":
        return <Badge className="bg-green-600">Resolvido</Badge>;
      case "closed":
        return <Badge className="bg-gray-600">Fechado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "low":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Baixa</Badge>;
      case "medium":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Média</Badge>;
      case "high":
        return <Badge variant="outline" className="bg-orange-50 text-orange-700">Alta</Badge>;
      case "urgent":
        return <Badge variant="outline" className="bg-red-50 text-red-700">Urgente</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      bug: "Bug",
      feature_request: "Solicitação de Recurso",
      improvement: "Melhoria",
      complaint: "Reclamação",
      praise: "Elogio",
      other: "Outro",
    };
    return labels[cat] || cat;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 rounded-lg">
            <MessageSquare className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gerenciar Feedback</h1>
            <p className="text-gray-600">Visualize e responda aos feedbacks dos usuários</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-red-600">{newCount || 0}</div>
          <p className="text-sm text-gray-600">Novos feedbacks</p>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600">{allFeedbacks?.length || 0}</div>
            <p className="text-sm text-gray-600">Total de Feedbacks</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{newCount || 0}</div>
            <p className="text-sm text-gray-600">Novos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-yellow-600">
              {allFeedbacks?.filter((f: any) => f.status === "in_progress").length || 0}
            </div>
            <p className="text-sm text-gray-600">Em Progresso</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">
              {allFeedbacks?.filter((f: any) => f.status === "resolved").length || 0}
            </div>
            <p className="text-sm text-gray-600">Resolvidos</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Feedbacks */}
      <Card>
        <CardHeader>
          <CardTitle>Feedbacks Recebidos</CardTitle>
          <CardDescription>Clique em um feedback para visualizar e responder</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-gray-500">Carregando feedbacks...</p>
          ) : allFeedbacks && allFeedbacks.length > 0 ? (
            <div className="space-y-3">
              {allFeedbacks.map((feedback: any) => (
                <Dialog key={feedback.id}>
                  <DialogTrigger asChild>
                    <div
                      onClick={() => setSelectedFeedback(feedback)}
                      className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{feedback.subject}</h3>
                            {getStatusBadge(feedback.status)}
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">{feedback.message}</p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <span className="text-xs text-gray-500">
                              {getCategoryLabel(feedback.category)}
                            </span>
                            {getPriorityBadge(feedback.priority)}
                            <span className="text-xs text-gray-400">
                              {new Date(feedback.createdAt).toLocaleDateString("pt-BR")}
                            </span>
                          </div>
                        </div>
                        <Eye className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  </DialogTrigger>

                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>{feedback.subject}</DialogTitle>
                      <DialogDescription>
                        Enviado em {new Date(feedback.createdAt).toLocaleDateString("pt-BR")}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                      {/* Informações do Feedback */}
                      <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Mensagem</p>
                          <p className="text-sm text-gray-600 mt-1">{feedback.message}</p>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-700">Status</p>
                            <div className="mt-1 flex gap-1 flex-wrap">
                              {getStatusBadge(feedback.status)}
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Categoria</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {getCategoryLabel(feedback.category)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Prioridade</p>
                            <div className="mt-1">
                              {getPriorityBadge(feedback.priority)}
                            </div>
                          </div>
                        </div>

                        {/* Ações de Status */}
                        <div className="flex gap-2 pt-2 border-t">
                          <Button
                            size="sm"
                            variant={feedback.status === "read" ? "default" : "outline"}
                            onClick={() => handleUpdateStatus(feedback.id, "read")}
                          >
                            Marcar como Lido
                          </Button>
                          <Button
                            size="sm"
                            variant={feedback.status === "in_progress" ? "default" : "outline"}
                            onClick={() => handleUpdateStatus(feedback.id, "in_progress")}
                          >
                            Em Progresso
                          </Button>
                          <Button
                            size="sm"
                            variant={feedback.status === "resolved" ? "default" : "outline"}
                            onClick={() => handleUpdateStatus(feedback.id, "resolved")}
                          >
                            Resolvido
                          </Button>
                        </div>
                      </div>

                      {/* Respostas */}
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Respostas</p>
                        {responses && responses.length > 0 ? (
                          <div className="space-y-3 mb-4">
                            {responses.map((response: any) => (
                              <div
                                key={response.id}
                                className={`p-3 rounded-lg ${
                                  response.isInternal
                                    ? "bg-yellow-50 border border-yellow-200"
                                    : "bg-blue-50 border border-blue-200"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <p className="text-xs font-medium text-gray-600">
                                    {response.isInternal ? "Nota Interna" : "Resposta Enviada"}
                                  </p>
                                  <span className="text-xs text-gray-500">
                                    {new Date(response.createdAt).toLocaleDateString("pt-BR")}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700">{response.message}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 mb-4">Nenhuma resposta enviada</p>
                        )}
                      </div>

                      {/* Formulário de Resposta */}
                      <div className="border-t pt-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Enviar Resposta</p>
                        <Textarea
                          placeholder="Digite sua resposta ao usuário..."
                          value={responseMessage}
                          onChange={(e) => setResponseMessage(e.target.value)}
                          rows={3}
                        />
                        <Button
                          onClick={handleSubmitResponse}
                          disabled={isSubmittingResponse || !responseMessage.trim()}
                          className="mt-3 w-full bg-blue-600 hover:bg-blue-700"
                        >
                          <Send className="w-4 h-4 mr-2" />
                          {isSubmittingResponse ? "Enviando..." : "Enviar Resposta"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Nenhum feedback recebido ainda</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
