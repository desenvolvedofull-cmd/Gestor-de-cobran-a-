import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Crown, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: string;
  icon: React.ReactNode;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Básico",
    description: "Perfeito para começar",
    price: 29.99,
    currency: "USD",
    interval: "/mês",
    icon: <Zap className="h-8 w-8 text-blue-500" />,
    features: [
      "Até 100 clientes",
      "Até 500 dívidas",
      "Mensagens WhatsApp básicas",
      "1 usuário",
      "Suporte por email",
      "Relatórios simples",
    ],
    cta: "Começar Agora",
  },
  {
    id: "professional",
    name: "Profissional",
    description: "Para empresas em crescimento",
    price: 79.99,
    currency: "USD",
    interval: "/mês",
    icon: <Crown className="h-8 w-8 text-purple-500" />,
    features: [
      "Até 1000 clientes",
      "Até 5000 dívidas",
      "Mensagens WhatsApp avançadas",
      "Até 5 usuários",
      "Suporte prioritário",
      "Relatórios avançados",
      "Integração com Mercado Pago",
      "Automação de cobranças",
    ],
    highlighted: true,
    cta: "Começar Teste Grátis",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Para grandes operações",
    price: 199.99,
    currency: "USD",
    interval: "/mês",
    icon: <Sparkles className="h-8 w-8 text-yellow-500" />,
    features: [
      "Clientes ilimitados",
      "Dívidas ilimitadas",
      "Todas as funcionalidades",
      "Usuários ilimitados",
      "Suporte 24/7 dedicado",
      "Relatórios customizados",
      "Integração com múltiplos gateways",
      "API customizada",
      "SLA garantido",
    ],
    cta: "Contatar Vendas",
  },
];

const CREDITS_PACKAGES = [
  {
    id: "credits-100",
    name: "100 Créditos",
    credits: 100,
    price: 9.99,
    savings: "0%",
  },
  {
    id: "credits-500",
    name: "500 Créditos",
    credits: 500,
    price: 39.99,
    savings: "20%",
  },
  {
    id: "credits-1000",
    name: "1000 Créditos",
    credits: 1000,
    price: 69.99,
    savings: "30%",
  },
];

export default function Pricing() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const handleSubscribe = (planId: string) => {
    toast.loading("Redirecionando para checkout...");
    // Aqui você chamaria a API para criar uma sessão de checkout do Stripe
    setTimeout(() => {
      toast.success("Redirecionando para Stripe...");
    }, 1000);
  };

  const handleBuyCredits = (packageId: string) => {
    toast.loading("Processando compra de créditos...");
    // Aqui você chamaria a API para processar a compra de créditos
    setTimeout(() => {
      toast.success("Redirecionando para checkout...");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-white mb-4">
          Planos Simples e Transparentes
        </h1>
        <p className="text-xl text-gray-400 mb-8">
          Escolha o plano perfeito para sua empresa
        </p>

        {/* Billing Cycle Toggle */}
        <div className="flex justify-center gap-4 mb-12">
          <Button
            variant={billingCycle === "monthly" ? "default" : "outline"}
            onClick={() => setBillingCycle("monthly")}
            className="px-6"
          >
            Mensal
          </Button>
          <Button
            variant={billingCycle === "yearly" ? "default" : "outline"}
            onClick={() => setBillingCycle("yearly")}
            className="px-6"
          >
            Anual (20% de desconto)
          </Button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`relative flex flex-col ${
                plan.highlighted
                  ? "border-purple-500 border-2 shadow-2xl shadow-purple-500/20 scale-105"
                  : "border-gray-700"
              } bg-gray-800`}
            >
              {plan.highlighted && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600">
                  Mais Popular
                </Badge>
              )}

              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  {plan.icon}
                  <CardTitle className="text-white">{plan.name}</CardTitle>
                </div>
                <CardDescription className="text-gray-400">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col">
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-white">
                      ${plan.price}
                    </span>
                    <span className="text-gray-400">{plan.interval}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleSubscribe(plan.id)}
                  variant={plan.highlighted ? "default" : "outline"}
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Credits Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-white mb-4 text-center">
            Comprar Créditos
          </h2>
          <p className="text-gray-400 text-center mb-12">
            Use créditos para enviar mensagens e agendar cobranças
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {CREDITS_PACKAGES.map((pkg) => (
              <Card key={pkg.id} className="border-gray-700 bg-gray-800">
                <CardHeader>
                  <CardTitle className="text-white">{pkg.name}</CardTitle>
                  {pkg.savings !== "0%" && (
                    <Badge className="w-fit bg-green-600 mt-2">
                      Economize {pkg.savings}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="flex flex-col">
                  <div className="mb-6">
                    <div className="text-3xl font-bold text-white mb-2">
                      ${pkg.price}
                    </div>
                    <p className="text-gray-400 text-sm">
                      {(pkg.credits / pkg.price).toFixed(2)} créditos por dólar
                    </p>
                  </div>

                  <Button
                    onClick={() => handleBuyCredits(pkg.id)}
                    variant="outline"
                    className="w-full"
                  >
                    Comprar Agora
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            Perguntas Frequentes
          </h2>

          <div className="space-y-6">
            <div className="border-b border-gray-700 pb-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                Posso mudar de plano a qualquer momento?
              </h3>
              <p className="text-gray-400">
                Sim! Você pode fazer upgrade ou downgrade do seu plano a qualquer momento. As mudanças entram em vigor imediatamente.
              </p>
            </div>

            <div className="border-b border-gray-700 pb-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                Existe período de teste gratuito?
              </h3>
              <p className="text-gray-400">
                Sim! Os planos Profissional e Enterprise incluem 14 dias de teste gratuito. Nenhum cartão de crédito necessário.
              </p>
            </div>

            <div className="border-b border-gray-700 pb-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                O que acontece quando meu período de teste termina?
              </h3>
              <p className="text-gray-400">
                Você será notificado 3 dias antes do fim do período de teste. Você pode cancelar a qualquer momento sem ser cobrado.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Vocês oferecem desconto para pagamento anual?
              </h3>
              <p className="text-gray-400">
                Sim! Economize 20% ao pagar anualmente. Basta selecionar "Anual" na alternância de ciclo de faturamento.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
