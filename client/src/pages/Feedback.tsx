import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { MessageSquare, Send, AlertCircle, CheckCircle, Clock } from "lucide-react";

export default function Feedback() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("other");
  const [priority, setPriority] = useState("medium");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createFeedbackMutation = trpc.feedback.create.useMutation();
  const { data: userFeedbacks, isLoading } = trpc.feedback.listByUser.useQuery();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim() || !message.trim()) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    setIsSubmitting(true);
    try {
      await createFeedbackMutation.mutateAsync({
        subject,
        message,
        category: category as any,
        priority: priority as any,
      });

      toast.success("Feedback enviado com sucesso!");
      setSubject("");
      setMessage("");
      setCategory("other");
      setPriority("medium");
    } catch (error) {
      toast.error("Erro ao enviar feedback");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700">Novo</Badge>;
      case "read":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700">Lido</Badge>;
      case "in_progress":
        return <Badge variant="outline" className="bg-purple-50 text-purple-700">Em Progresso</Badge>;
      case "resolved":
        return <Badge variant="outline" className="bg-green-50 text-green-700">Resolvido</Badge>;
      case "closed":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700">Fechado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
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
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-100 rounded-lg">
          <MessageSquare className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Feedback</h1>
          <p className="text-gray-600">Compartilhe suas sugestões, problemas e elogios conosco</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulário */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Enviar Feedback</CardTitle>
              <CardDescription>
                Sua opinião é importante para melhorarmos nosso serviço
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Assunto */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assunto *
                  </label>
                  <Input
                    placeholder="Resumo do seu feedback"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    maxLength={255}
                  />
                </div>

                {/* Mensagem */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mensagem *
                  </label>
                  <Textarea
                    placeholder="Descreva em detalhes seu feedback, sugestão ou problema"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                  />
                </div>

                {/* Categoria e Prioridade */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoria
                    </label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bug">Bug</SelectItem>
                        <SelectItem value="feature_request">Solicitação de Recurso</SelectItem>
                        <SelectItem value="improvement">Melhoria</SelectItem>
                        <SelectItem value="complaint">Reclamação</SelectItem>
                        <SelectItem value="praise">Elogio</SelectItem>
                        <SelectItem value="other">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Prioridade
                    </label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Baixa</SelectItem>
                        <SelectItem value="medium">Média</SelectItem>
                        <SelectItem value="high">Alta</SelectItem>
                        <SelectItem value="urgent">Urgente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Botão de Envio */}
                <Button
                  type="submit"
                  disabled={isSubmitting || !subject.trim() || !message.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Enviando..." : "Enviar Feedback"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Estatísticas */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Seus Feedbacks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {userFeedbacks?.length || 0}
              </div>
              <p className="text-sm text-gray-600">Feedbacks enviados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-blue-600 mt-0.5" />
                <p>Seja específico e detalhado em sua descrição</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-green-600 mt-0.5" />
                <p>Inclua passos para reproduzir bugs</p>
              </div>
              <div className="flex gap-2">
                <Clock className="w-4 h-4 flex-shrink-0 text-orange-600 mt-0.5" />
                <p>Respostas podem levar até 48 horas</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Lista de Feedbacks */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Histórico de Feedbacks</h2>
        
        {isLoading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-500">Carregando feedbacks...</p>
            </CardContent>
          </Card>
        ) : userFeedbacks && userFeedbacks.length > 0 ? (
          <div className="space-y-3">
            {userFeedbacks.map((feedback: any) => (
              <Card key={feedback.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{feedback.subject}</h3>
                        {getStatusBadge(feedback.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{feedback.message}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-500">
                          {getCategoryLabel(feedback.category)}
                        </span>
                        {getPriorityBadge(feedback.priority)}
                        <span className="text-xs text-gray-400">
                          {new Date(feedback.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-gray-500">
                Nenhum feedback enviado ainda. Comece compartilhando sua opinião!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
