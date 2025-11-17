import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/_core/hooks/useAuth";

/**
 * Componente que exibe um alert dialog para usuários em versão de avaliação
 * Especificamente para o email joao@teste.com
 * 
 * O alert aparece apenas uma vez por sessão do navegador
 */
export function TrialAlertDialog() {
  const { user, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Aguardar carregamento do usuário
    if (loading) return;

    // Verificar se já foi mostrado nesta sessão
    const trialAlertShown = sessionStorage.getItem("trial-alert-shown");
    
    // Verificar se o usuário é o usuário de teste
    const isTrialUser = user?.email === "joao@teste.com";

    // Log para debug
    console.log("[TrialAlert] User:", user?.email);
    console.log("[TrialAlert] Is Trial User:", isTrialUser);
    console.log("[TrialAlert] Already Shown:", !!trialAlertShown);

    // Mostrar o alert se for o usuário de teste e ainda não foi mostrado
    if (isTrialUser && !trialAlertShown) {
      console.log("[TrialAlert] Showing alert...");
      setIsOpen(true);
      sessionStorage.setItem("trial-alert-shown", "true");
    }
  }, [user, loading]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent className="bg-slate-800 border-slate-700 max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white text-xl flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            Versão de Avaliação
          </AlertDialogTitle>
          <AlertDialogDescription className="text-slate-300 text-base mt-4 leading-relaxed">
            Apresentamos a versão de avaliação. Seu feedback é fundamental para o aprimoramento contínuo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-end gap-3 mt-6">
          <AlertDialogAction
            onClick={handleClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6"
          >
            Entendi
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
