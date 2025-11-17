import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, TrendingUp, Users, Clock, Send, AlertCircle } from "lucide-react";

/**
 * Página de Dashboard WhatsApp
 * Exibe estatísticas e métricas de mensagens WhatsApp
 */
export default function WhatsAppDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard WhatsApp</h1>
        <p className="text-gray-400 mt-1">Visualize estatísticas e métricas de suas mensagens WhatsApp</p>
      </div>

      {/* Estatísticas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Mensagens Enviadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">1,234</div>
            <p className="text-xs text-gray-500 mt-1">Últimos 30 dias</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Taxa de Entrega
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">98.5%</div>
            <p className="text-xs text-gray-500 mt-1">Mensagens entregues</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Conversas Ativas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">156</div>
            <p className="text-xs text-gray-500 mt-1">Clientes em conversa</p>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Tempo Médio de Resposta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">2.5h</div>
            <p className="text-xs text-gray-500 mt-1">Resposta aos clientes</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Mensagens */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white">Mensagens por Dia</CardTitle>
          <CardDescription className="text-gray-400">Últimos 7 dias</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-around gap-2">
            {[120, 150, 130, 180, 160, 190, 200].map((value, index) => (
              <div key={index} className="flex flex-col items-center gap-2">
                <div
                  className="w-8 bg-blue-500 rounded-t"
                  style={{ height: `${(value / 200) * 200}px` }}
                />
                <span className="text-xs text-gray-400">Dia {index + 1}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Ações Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Send className="h-5 w-5" />
              Enviar Mensagem
            </CardTitle>
            <CardDescription className="text-gray-400">Envie uma mensagem para um cliente</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">Enviar Agora</Button>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Agendar Mensagem
            </CardTitle>
            <CardDescription className="text-gray-400">Agende uma mensagem para depois</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-green-600 hover:bg-green-700">Agendar</Button>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Ver Alertas
            </CardTitle>
            <CardDescription className="text-gray-400">Verifique mensagens com erro</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full bg-red-600 hover:bg-red-700">Ver Alertas</Button>
          </CardContent>
        </Card>
      </div>

      {/* Conversas Recentes */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg text-white">Conversas Recentes</CardTitle>
          <CardDescription className="text-gray-400">Últimas conversas com clientes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { name: "João Silva", message: "Olá, tudo bem?", time: "2 min atrás" },
              { name: "Maria Santos", message: "Qual é o preço?", time: "15 min atrás" },
              { name: "Pedro Costa", message: "Obrigado pela ajuda!", time: "1 hora atrás" },
            ].map((conversation, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div>
                  <p className="text-white font-medium">{conversation.name}</p>
                  <p className="text-sm text-gray-400">{conversation.message}</p>
                </div>
                <span className="text-xs text-gray-500">{conversation.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
