"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Upload, X, Loader2, MapPin } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/store/auth.store";
import { Category } from "@/lib/types";
import api from "@/lib/api";
import { toast } from "sonner";

const schema = z.object({
  title: z.string().min(5, "Título deve ter ao menos 5 caracteres").max(150),
  description: z.string().min(20, "Descreva com ao menos 20 caracteres"),
  neighborhood: z.string().min(2, "Informe o bairro"),
  address: z.string().optional(),
  categoryId: z.string().min(1, "Selecione uma categoria"),
  isAnonymous: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

interface UploadedImage {
  url: string;
  publicId: string;
  preview: string;
}

export default function NewReportPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    api.get("/categories").then(({ data }) => setCategories(data));
  }, [user]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (images.length + files.length > 5) {
      toast.error("Máximo de 5 imagens");
      return;
    }
    setUploading(true);
    try {
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        const { data } = await api.post("/upload/image", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const preview = URL.createObjectURL(file);
        setImages((prev) => [...prev, { url: data.url, publicId: data.publicId, preview }]);
      }
      toast.success("Imagem(ns) enviada(s)!");
    } catch {
      toast.error("Erro ao enviar imagem");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function getLocation() {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Localização capturada!");
      },
      () => toast.error("Não foi possível obter localização")
    );
  }

  async function onSubmit(data: FormData) {
    if (images.length === 0) {
      toast.error("Adicione ao menos uma imagem");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...data,
        attachments: images.map(({ url, publicId }) => ({ url, publicId })),
        latitude: location?.lat,
        longitude: location?.lng,
      };
      const { data: report } = await api.post("/reports", payload);
      toast.success("Denúncia registrada com sucesso!");
      router.push(`/reports/${report.id}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao registrar denúncia");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-6">📝 Nova Denúncia</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Informações da Denúncia</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label>Título *</Label>
                <Input placeholder="Ex: Buraco enorme na Rua das Flores" {...register("title")} />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-1">
                <Label>Categoria *</Label>
                <Select onValueChange={(v: string | null) => { setValue("categoryId", v ?? ""); }}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.icon} {c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
              </div>

              <div className="space-y-1">
                <Label>Descrição *</Label>
                <Textarea
                  placeholder="Descreva o problema em detalhes..."
                  rows={4}
                  {...register("description")}
                />
                {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Bairro *</Label>
                  <Input placeholder="Nome do bairro" {...register("neighborhood")} />
                  {errors.neighborhood && <p className="text-xs text-destructive">{errors.neighborhood.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label>Endereço (opcional)</Label>
                  <Input placeholder="Rua, número..." {...register("address")} />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" size="sm" onClick={getLocation} className="gap-2">
                  <MapPin className="w-4 h-4" />
                  {location ? "Localização capturada ✓" : "Capturar localização GPS"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Fotos * (mín. 1, máx. 5)</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 mb-3">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-lg overflow-hidden border">
                    <Image src={img.preview} alt="" fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 text-white hover:bg-black"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 text-xs bg-primary text-white rounded px-1">Principal</span>
                    )}
                  </div>
                ))}
                {images.length < 5 && (
                  <label className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                    {uploading ? <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /> : <Upload className="w-6 h-6 text-muted-foreground" />}
                    <span className="text-xs text-muted-foreground mt-1">Adicionar</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" size="lg" disabled={submitting || uploading}>
            {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Registrar Denúncia
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
