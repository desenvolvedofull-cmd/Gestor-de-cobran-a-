import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Home, ShoppingBag } from "lucide-react";

export default function CheckoutSuccess() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Aqui você poderia fazer uma chamada para confirmar o pagamento
    // e atualizar o banco de dados
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <Card className="bg-gray-800 border-gray-700 max-w-md w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl text-white">Pagamento Realizado!</CardTitle>
          <CardDescription className="text-gray-400">
            Sua compra foi processada com sucesso
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-gray-700/50 rounded-lg p-4 space-y-2">
            <p className="text-gray-400 text-sm">
              <span className="font-semibold text-white">Número do Pedido:</span>
            </p>
            <p className="text-white font-mono text-sm break-all">
              #ORD-{Date.now()}
            </p>
          </div>

          <div className="bg-gray-700/50 rounded-lg p-4 space-y-2">
            <p className="text-gray-400 text-sm">
              <span className="font-semibold text-white">Status:</span>
            </p>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <span className="text-green-400 font-medium">Confirmado</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-gray-400 text-sm">
              Um email de confirmação foi enviado para seu endereço de email registrado.
            </p>
            <p className="text-gray-400 text-sm">
              Você pode acompanhar seu pedido na seção de histórico de transações.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              onClick={() => setLocation("/products")}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              Continuar Comprando
            </Button>
            <Button
              onClick={() => setLocation("/")}
              variant="outline"
              className="w-full border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <Home className="h-4 w-4 mr-2" />
              Voltar ao Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
