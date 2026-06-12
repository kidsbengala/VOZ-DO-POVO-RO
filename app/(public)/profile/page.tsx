"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Loader2, Clock } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/store/auth.store";
import { Report } from "@/lib/types";
import { ReportCard } from "@/components/reports/report-card";
import api from "@/lib/api";
import { toast } from "sonner";

const profileSchema = z.object({ name: z.string().min(2, "Mínimo 2 caracteres") });
const passwordSchema = z.object({
  oldPassword: z.string().min(1, "Obrigatório"),
  newPassword: z.string().min(8, "Mínimo 8 caracteres"),
}).refine((d) => d.oldPassword !== d.newPassword, { message: "Deve ser diferente da senha atual", path: ["newPassword"] });

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [history, setHistory] = useState<Report[]>([]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const profileForm = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name || "" } });
  const passwordForm = useForm({ resolver: zodResolver(passwordSchema) });

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    api.get("/users/me/history").then(({ data }) => setHistory(data));
  }, [user]);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post("/upload/image", form, { headers: { "Content-Type": "multipart/form-data" } });
      await api.patch("/users/me", { avatar: data.url, avatarPublicId: data.publicId });
      updateUser({ avatar: data.url });
      toast.success("Foto atualizada!");
    } catch {
      toast.error("Erro ao atualizar foto");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleProfileSave(data: { name: string }) {
    try {
      await api.patch("/users/me", data);
      updateUser(data);
      toast.success("Perfil atualizado!");
    } catch {
      toast.error("Erro ao atualizar perfil");
    }
  }

  async function handlePasswordChange(data: { oldPassword: string; newPassword: string }) {
    try {
      await api.patch("/users/me/password", data);
      toast.success("Senha alterada com sucesso!");
      passwordForm.reset();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao alterar senha");
    }
  }

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Tabs defaultValue="profile">
          <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <label className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1.5 cursor-pointer hover:bg-primary/90 transition-colors">
                {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <TabsList className="mb-6">
            <TabsTrigger value="profile">Perfil</TabsTrigger>
            <TabsTrigger value="password">Senha</TabsTrigger>
            <TabsTrigger value="history">Histórico</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader><CardTitle className="text-base">Informações Pessoais</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={profileForm.handleSubmit(handleProfileSave)} className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <Label>Nome</Label>
                    <Input {...profileForm.register("name")} />
                    {profileForm.formState.errors.name && (
                      <p className="text-xs text-destructive">{profileForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label>E-mail</Label>
                    <Input value={user.email} disabled className="opacity-60" />
                  </div>
                  <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                    {profileForm.formState.isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Salvar
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="password">
            <Card>
              <CardHeader><CardTitle className="text-base">Alterar Senha</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4 max-w-md">
                  <div className="space-y-1">
                    <Label>Senha atual</Label>
                    <Input type="password" {...passwordForm.register("oldPassword")} />
                    {passwordForm.formState.errors.oldPassword && (
                      <p className="text-xs text-destructive">{passwordForm.formState.errors.oldPassword.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label>Nova senha</Label>
                    <Input type="password" {...passwordForm.register("newPassword")} />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="text-xs text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                    )}
                  </div>
                  <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                    {passwordForm.formState.isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Alterar Senha
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" /> Minhas Denúncias ({history.length})
              </h2>
              {history.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Nenhuma denúncia registrada ainda.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {history.map((report, i) => (
                    <ReportCard key={report.id} report={report} index={i} />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}
