import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Save, X, Eye, EyeOff, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  password: string;
  phone?: string;
  company?: string;
  role: "user" | "admin";
  profileImage?: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<UserProfile | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { user: authUser } = useAuth();
  const { data: userProfile } = trpc.auth.me.useQuery();

  useEffect(() => {
    if (userProfile) {
      const profile: UserProfile = {
        id: userProfile.id?.toString() || "",
        name: userProfile.name || "",
        email: userProfile.email || "",
        password: "", // Não exibir senha real
        phone: "",
        company: "",
        role: (userProfile.role as "user" | "admin") || "user",
      };
      setProfile(profile);
      setFormData(profile);
    }
  }, [userProfile]);

  const handleSave = () => {
    if (formData) {
      setProfile(formData);
      setIsEditing(false);
      setImagePreview(null);
      toast.success("Perfil atualizado com sucesso!");
      // TODO: Implementar API para salvar alterações do perfil
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setImagePreview(null);
    setIsEditing(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Arquivo muito grande! Máximo 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImagePreview(result);
        if (formData) {
          setFormData({ ...formData, profileImage: result });
        }
        toast.success("Foto carregada com sucesso!");
      };
      reader.onerror = () => {
        toast.error("Erro ao carregar a foto");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    if (formData) {
      setFormData({ ...formData, profileImage: undefined });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("Foto removida!");
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (!profile || !formData || !userProfile) return <div className="text-white text-center py-8">Carregando...</div>;

  const displayImage = imagePreview || formData.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <User className="h-8 w-8 text-blue-400" />
          <h1 className="text-4xl font-bold text-white">Meu Perfil</h1>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
          {!isEditing ? (
            <>
              <div className="flex justify-center mb-8">
                <img
                  src={displayImage}
                  alt="Perfil"
                  className="w-32 h-32 rounded-full border-4 border-blue-500 object-cover"
                />
              </div>

              <div className="space-y-6 mb-8">
                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Nome Completo</label>
                  <div className="bg-gray-700 border border-gray-600 rounded px-4 py-3 text-white">{profile.name}</div>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Email</label>
                  <div className="bg-gray-700 border border-gray-600 rounded px-4 py-3 text-white">{profile.email}</div>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Telefone</label>
                  <div className="bg-gray-700 border border-gray-600 rounded px-4 py-3 text-white">{profile.phone || "Não informado"}</div>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Empresa</label>
                  <div className="bg-gray-700 border border-gray-600 rounded px-4 py-3 text-white">{profile.company || "Não informado"}</div>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Função</label>
                  <div className={`rounded px-4 py-3 font-bold ${profile.role === "admin" ? "bg-purple-900/50 text-purple-300" : "bg-blue-900/50 text-blue-300"}`}>
                    {profile.role === "admin" ? "Administrador" : "Usuário Padrão"}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Senha</label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-gray-700 border border-gray-600 rounded px-4 py-3 text-white">
                      {showPassword ? profile.password : "••••••••"}
                    </div>
                    <Button onClick={() => setShowPassword(!showPassword)} className="bg-gray-600 hover:bg-gray-700 text-white">
                      {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <Button onClick={() => setIsEditing(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3">
                Editar Perfil
              </Button>
            </>
          ) : (
            <>
              <div className="flex flex-col items-center mb-8">
                <img
                  src={displayImage}
                  alt="Perfil"
                  className="w-32 h-32 rounded-full border-4 border-blue-500 object-cover mb-4"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="profile-image-input"
                />
                <Button
                  onClick={triggerFileInput}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 font-bold"
                >
                  <Upload className="h-4 w-4" /> Alterar Foto
                </Button>
                {(imagePreview || formData.profileImage) && (
                  <Button
                    onClick={handleRemoveImage}
                    className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-sm"
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Remover Foto
                  </Button>
                )}
              </div>

              <div className="space-y-6 mb-8">
                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Nome Completo</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Email</label>
                  <Input
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Telefone</label>
                  <Input
                    value={formData.phone || ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+55 (11) 98765-4321"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Empresa</label>
                  <Input
                    value={formData.company || ""}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Sua empresa"
                    className="bg-gray-700 border-gray-600 text-white"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 text-sm font-bold mb-2">Senha</label>
                  <div className="flex gap-2">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="flex-1 bg-gray-700 border-gray-600 text-white"
                    />
                    <Button onClick={() => setShowPassword(!showPassword)} className="bg-gray-600 hover:bg-gray-700 text-white">
                      {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3">
                  <Save className="h-4 w-4 mr-2" /> Salvar Alterações
                </Button>
                <Button onClick={handleCancel} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3">
                  <X className="h-4 w-4 mr-2" /> Cancelar
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
