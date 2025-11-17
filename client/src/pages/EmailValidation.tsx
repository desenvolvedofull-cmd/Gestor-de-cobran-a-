import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Loader2, Mail, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface EmailValidationResult {
  email: string;
  isValid: boolean;
  isDisposable: boolean;
  isBounced: boolean;
  bounceReason?: string;
  lastValidatedAt?: Date;
}

export default function EmailValidation() {
  const [email, setEmail] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [result, setResult] = useState<EmailValidationResult | null>(null);

  const validateMutation = trpc.notifications.validateEmail.useMutation();
  const bulkValidateMutation = trpc.notifications.bulkValidateEmails.useMutation();

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Digite um email para validar");
      return;
    }

    setIsValidating(true);
    try {
      const validationResult = await validateMutation.mutateAsync({ email });
      setResult(validationResult);

      if (validationResult.isValid && !validationResult.isDisposable && !validationResult.isBounced) {
        toast.success("✅ Email válido e seguro!");
      } else if (validationResult.isDisposable) {
        toast.warning("⚠️ Email descartável detectado");
      } else if (validationResult.isBounced) {
        toast.error("❌ Email com histórico de bounce");
      } else {
        toast.error("❌ Email inválido");
      }
    } catch (error) {
      toast.error("Erro ao validar email");
    } finally {
      setIsValidating(false);
    }
  };

  const handleBulkValidate = async () => {
    toast.info("Funcionalidade de validação em massa em desenvolvimento");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Validação de Email</h1>
        <p className="text-gray-400 mt-2">Valide emails em tempo real com detecção de bounce e emails descartáveis</p>
      </div>

      {/* Validation Form */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-400" />
            Validar Email
          </CardTitle>
          <CardDescription className="text-gray-400">
            Verifique se um email é válido, descartável ou tem histórico de bounce
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleValidate} className="space-y-4">
            <div>
              <label className="text-sm text-gray-300 block mb-2">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@exemplo.com"
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <Button
              type="submit"
              disabled={isValidating}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isValidating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Validar Email
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Validation Result */}
      {result && (
        <Card className={`border-2 ${result.isValid && !result.isDisposable && !result.isBounced ? "bg-green-900 border-green-700" : "bg-red-900 border-red-700"}`}>
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              {result.isValid && !result.isDisposable && !result.isBounced ? (
                <>
                  <CheckCircle className="h-6 w-6 text-green-400" />
                  Email Válido
                </>
              ) : (
                <>
                  <AlertCircle className="h-6 w-6 text-red-400" />
                  Email Inválido ou Suspeito
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-300 mb-2">Email</p>
                <p className="text-white font-mono break-all">{result.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-300 mb-2">Status de Validação</p>
                <Badge className={result.isValid ? "bg-green-600" : "bg-red-600"}>
                  {result.isValid ? "Válido" : "Inválido"}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-700 rounded">
                <p className="text-sm text-gray-400 mb-1">Email Descartável?</p>
                <div className="flex items-center gap-2">
                  {result.isDisposable ? (
                    <>
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                      <span className="text-yellow-500 font-semibold">Sim, descartável</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="text-green-500 font-semibold">Não, legítimo</span>
                    </>
                  )}
                </div>
              </div>
              <div className="p-3 bg-gray-700 rounded">
                <p className="text-sm text-gray-400 mb-1">Histórico de Bounce?</p>
                <div className="flex items-center gap-2">
                  {result.isBounced ? (
                    <>
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <span className="text-red-500 font-semibold">Sim, bounce detectado</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="text-green-500 font-semibold">Sem bounce</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {result.bounceReason && (
              <div className="p-3 bg-red-700 rounded">
                <p className="text-sm text-gray-300 mb-1">Motivo do Bounce</p>
                <p className="text-white">{result.bounceReason}</p>
              </div>
            )}

            {result.lastValidatedAt && (
              <div className="text-xs text-gray-400">
                Última validação: {new Date(result.lastValidatedAt).toLocaleDateString("pt-BR")} às {new Date(result.lastValidatedAt).toLocaleTimeString("pt-BR")}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Best Practices Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-400" />
            Melhores Práticas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-300">
          <div>
            <p className="font-semibold text-white mb-1">✓ Validar na Captura</p>
            <p>Valide emails quando clientes se cadastram para evitar dados inválidos</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">✓ Monitorar Bounces</p>
            <p>Acompanhe emails com histórico de bounce e remova da lista de envio</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">✓ Evitar Descartáveis</p>
            <p>Não envie para emails descartáveis (temp mail, guerrillamail, etc)</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">✓ Revalidar Periodicamente</p>
            <p>Revalide emails a cada 3-6 meses para manter lista limpa</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">✓ Implementar Double Opt-in</p>
            <p>Peça confirmação por email antes de adicionar à lista de envio</p>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Validation Card */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Validação em Massa</CardTitle>
          <CardDescription className="text-gray-400">
            Valide múltiplos emails de uma vez
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleBulkValidate}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            Validar Lista de Emails (CSV)
          </Button>
          <p className="text-xs text-gray-400 mt-3">
            Faça upload de um arquivo CSV com uma coluna de emails para validação em massa
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
