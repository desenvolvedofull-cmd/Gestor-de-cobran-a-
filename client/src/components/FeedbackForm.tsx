import { useState } from "react";
import { MessageSquare, X, Send, Star } from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { toast } from "sonner";

export default function FeedbackForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!feedback.trim()) {
      toast.error("Por favor, descreva seu feedback");
      return;
    }

    if (rating === 0) {
      toast.error("Por favor, selecione uma classificação");
      return;
    }

    setIsSubmitting(true);

    try {
      const stars = "⭐".repeat(rating);
      const message = `📝 NOVO FEEDBACK\n\n⭐ Classificação: ${stars} (${rating}/5)\n\n💬 Feedback:\n${feedback}${email ? `\n\n📧 Email: ${email}` : ""}\n\n🕐 Data: ${new Date().toLocaleString("pt-BR")}`;

      const encodedMessage = encodeURIComponent(message);
      const whatsappURL = `https://wa.me/5521998484383?text=${encodedMessage}`;

      window.open(whatsappURL, "_blank");

      toast.success("Feedback enviado para WhatsApp! Obrigado pela sugestão.");

      setRating(0);
      setFeedback("");
      setEmail("");
      setIsOpen(false);
    } catch (error) {
      toast.error("Erro ao enviar feedback. Tente novamente.");
      console.error("Erro ao enviar feedback:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Feedback Button in Sidebar */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
      >
        <MessageSquare className="h-4 w-4" />
        Enviar Feedback
      </button>

      {/* Feedback Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-purple-500" />
              Enviar Feedback
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Como você avalia nossa plataforma?
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`transition-colors ${
                      star <= rating
                        ? "text-yellow-400"
                        : "text-gray-600 hover:text-gray-500"
                    }`}
                  >
                    <Star className="h-6 w-6 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Seu email (opcional)
              </label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              />
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Seu feedback *
              </label>
              <Textarea
                placeholder="Compartilhe suas sugestões, problemas ou elogios..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 resize-none"
                rows={4}
              />
              <p className="text-xs text-gray-500 mt-1">
                {feedback.length}/500 caracteres
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 justify-end">
              <Button
                onClick={() => setIsOpen(false)}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || !feedback.trim() || rating === 0}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Enviar
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
