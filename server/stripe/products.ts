/**
 * Definições de produtos e preços do Stripe
 * Atualize este arquivo com seus produtos reais
 */

export const STRIPE_PRODUCTS = {
  // Plano Básico - Assinatura Mensal
  BASIC_MONTHLY: {
    name: "Plano Básico",
    description: "Perfeito para pequenas empresas",
    prices: {
      monthly: {
        amount: 2999, // $29.99 em centavos
        currency: "usd",
        interval: "month" as const,
        intervalCount: 1,
      },
    },
  },

  // Plano Profissional - Assinatura Mensal
  PROFESSIONAL_MONTHLY: {
    name: "Plano Profissional",
    description: "Para empresas em crescimento",
    prices: {
      monthly: {
        amount: 7999, // $79.99 em centavos
        currency: "usd",
        interval: "month" as const,
        intervalCount: 1,
      },
    },
  },

  // Plano Enterprise - Assinatura Mensal
  ENTERPRISE_MONTHLY: {
    name: "Plano Enterprise",
    description: "Para grandes empresas",
    prices: {
      monthly: {
        amount: 19999, // $199.99 em centavos
        currency: "usd",
        interval: "month" as const,
        intervalCount: 1,
      },
    },
  },

  // Créditos - Pagamento Único
  CREDITS_100: {
    name: "100 Créditos",
    description: "Adicionar 100 créditos à sua conta",
    prices: {
      oneTime: {
        amount: 999, // $9.99 em centavos
        currency: "usd",
        interval: "one_time" as const,
      },
    },
  },

  // Créditos - Pagamento Único
  CREDITS_500: {
    name: "500 Créditos",
    description: "Adicionar 500 créditos à sua conta",
    prices: {
      oneTime: {
        amount: 3999, // $39.99 em centavos
        currency: "usd",
        interval: "one_time" as const,
      },
    },
  },

  // Créditos - Pagamento Único
  CREDITS_1000: {
    name: "1000 Créditos",
    description: "Adicionar 1000 créditos à sua conta",
    prices: {
      oneTime: {
        amount: 6999, // $69.99 em centavos
        currency: "usd",
        interval: "one_time" as const,
      },
    },
  },
};

export type ProductKey = keyof typeof STRIPE_PRODUCTS;
export type PriceKey = "monthly" | "yearly" | "oneTime";

export interface PriceConfig {
  amount: number;
  currency: string;
  interval: "one_time" | "month" | "year";
  intervalCount?: number;
  trialDays?: number;
}

export function getProductByKey(key: ProductKey) {
  return STRIPE_PRODUCTS[key];
}

export function getAllProducts() {
  return Object.entries(STRIPE_PRODUCTS).map(([key, product]) => ({
    key,
    ...product,
  }));
}
