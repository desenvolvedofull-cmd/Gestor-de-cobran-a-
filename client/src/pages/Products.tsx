import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ShoppingCart, Search, Trash2, CheckCircle, AlertCircle, Loader2, Package,
  CreditCard, X, Plus, Minus
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface CartItem {
  productId: number;
  stripePriceId: string;
  productName: string;
  amount: number;
  currency: string;
  quantity: number;
}

export default function Products() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Fetch products
  const { data: products = [], isLoading: productsLoading } = trpc.stripe.listProducts.useQuery();

  // Fetch prices for each product
  const { data: allPrices = {} } = trpc.stripe.listPrices.useQuery(
    { stripeProductId: products[0]?.stripeProductId || "" },
    { enabled: products.length > 0 }
  );

  // Filter products by search term
  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  // Calculate cart totals
  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.amount * item.quantity), 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  // Add to cart
  const addToCart = (product: any, price: any) => {
    const existingItem = cart.find(
      item => item.stripePriceId === price.stripePriceId
    );

    if (existingItem) {
      setCart(cart.map(item =>
        item.stripePriceId === price.stripePriceId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        stripePriceId: price.stripePriceId,
        productName: product.name,
        amount: price.amount,
        currency: price.currency,
        quantity: 1,
      }]);
    }
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  // Remove from cart
  const removeFromCart = (stripePriceId: string) => {
    setCart(cart.filter(item => item.stripePriceId !== stripePriceId));
    toast.success("Item removido do carrinho");
  };

  // Update quantity
  const updateQuantity = (stripePriceId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(stripePriceId);
      return;
    }
    setCart(cart.map(item =>
      item.stripePriceId === stripePriceId
        ? { ...item, quantity }
        : item
    ));
  };

  // Checkout mutation
  const checkoutMutation = trpc.stripe.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      // Redirecionar para Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      toast.error("Erro ao processar checkout: " + error.message);
      setIsCheckingOut(false);
    },
  });

  // Handle checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Carrinho vazio!");
      return;
    }

    setIsCheckingOut(true);
    try {
      // Para múltiplos itens, você precisaria criar uma sessão com line items
      // Por enquanto, vamos fazer checkout do primeiro item
      const firstItem = cart[0];
      await checkoutMutation.mutateAsync({
        stripePriceId: firstItem.stripePriceId,
        successUrl: `${window.location.origin}/checkout/success`,
        cancelUrl: `${window.location.origin}/products`,
      });
    } catch (error) {
      console.error("Checkout error:", error);
    }
  };

  if (productsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-300">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <Package className="h-10 w-10 text-blue-500" />
                Catálogo de Produtos
              </h1>
              <p className="text-gray-400">Explore nossos produtos e serviços</p>
            </div>
            <button
              onClick={() => setShowCart(!showCart)}
              className="relative p-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <ShoppingCart className="h-6 w-6 text-white" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Products Grid */}
          <div className="lg:col-span-3">
            {filteredProducts.length === 0 ? (
              <Card className="bg-gray-800 border-gray-700">
                <CardContent className="pt-12 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">Nenhum produto encontrado</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="bg-gray-800 border-gray-700 hover:border-blue-500 transition-colors overflow-hidden"
                  >
                    {product.imageUrl && (
                      <div className="h-48 bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center overflow-hidden">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="text-white">{product.name}</CardTitle>
                      <CardDescription className="text-gray-400">
                        {product.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Placeholder prices - in real app, fetch from API */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                          <span className="text-gray-300">Preço único</span>
                          <span className="text-2xl font-bold text-blue-400">
                            R$ 99,90
                          </span>
                        </div>
                      </div>
                      <Button
                        onClick={() => addToCart(product, {
                          stripePriceId: `price_${product.id}`,
                          amount: 9990,
                          currency: "brl",
                        })}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Adicionar ao Carrinho
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          {showCart && (
            <div className="lg:col-span-1">
              <Card className="bg-gray-800 border-gray-700 sticky top-4">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white">Carrinho</CardTitle>
                    <button
                      onClick={() => setShowCart(false)}
                      className="p-1 hover:bg-gray-700 rounded"
                    >
                      <X className="h-5 w-5 text-gray-400" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">Carrinho vazio</p>
                  ) : (
                    <>
                      {/* Cart Items */}
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {cart.map((item) => (
                          <div
                            key={item.stripePriceId}
                            className="p-3 bg-gray-700/50 rounded-lg space-y-2"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <p className="text-white font-medium text-sm">
                                  {item.productName}
                                </p>
                                <p className="text-gray-400 text-xs">
                                  R$ {(item.amount / 100).toFixed(2)}
                                </p>
                              </div>
                              <button
                                onClick={() => removeFromCart(item.stripePriceId)}
                                className="p-1 hover:bg-red-600/20 rounded text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateQuantity(item.stripePriceId, item.quantity - 1)}
                                className="p-1 hover:bg-gray-600 rounded"
                              >
                                <Minus className="h-3 w-3 text-gray-300" />
                              </button>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => updateQuantity(item.stripePriceId, parseInt(e.target.value) || 1)}
                                className="w-12 bg-gray-600 text-white text-center rounded text-sm"
                              />
                              <button
                                onClick={() => updateQuantity(item.stripePriceId, item.quantity + 1)}
                                className="p-1 hover:bg-gray-600 rounded"
                              >
                                <Plus className="h-3 w-3 text-gray-300" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Cart Summary */}
                      <div className="border-t border-gray-700 pt-4 space-y-3">
                        <div className="flex justify-between text-gray-300">
                          <span>Subtotal:</span>
                          <span>R$ {(cartTotal / 100).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-300">
                          <span>Taxa:</span>
                          <span>R$ 0,00</span>
                        </div>
                        <div className="flex justify-between text-white font-bold text-lg border-t border-gray-700 pt-3">
                          <span>Total:</span>
                          <span>R$ {(cartTotal / 100).toFixed(2)}</span>
                        </div>
                        <Button
                          onClick={handleCheckout}
                          disabled={isCheckingOut || cart.length === 0}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          {isCheckingOut ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Processando...
                            </>
                          ) : (
                            <>
                              <CreditCard className="h-4 w-4 mr-2" />
                              Ir para Checkout
                            </>
                          )}
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
