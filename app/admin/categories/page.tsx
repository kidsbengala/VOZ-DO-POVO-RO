"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Category } from "@/lib/types";
import api from "@/lib/api";
import { toast } from "sonner";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [dialog, setDialog] = useState<{ open: boolean; category?: Category }>({ open: false });
  const [form, setForm] = useState({ name: "", slug: "", icon: "", color: "#6b7280" });

  useEffect(() => { fetchCategories(); }, []);

  async function fetchCategories() {
    const { data } = await api.get("/categories/admin");
    setCategories(data);
  }

  function openCreate() {
    setForm({ name: "", slug: "", icon: "", color: "#6b7280" });
    setDialog({ open: true });
  }

  function openEdit(cat: Category) {
    setForm({ name: cat.name, slug: cat.slug, icon: cat.icon || "", color: cat.color || "#6b7280" });
    setDialog({ open: true, category: cat });
  }

  async function handleSave() {
    try {
      if (dialog.category) {
        await api.patch(`/categories/${dialog.category.id}`, form);
        toast.success("Categoria atualizada!");
      } else {
        await api.post("/categories", form);
        toast.success("Categoria criada!");
      }
      setDialog({ open: false });
      fetchCategories();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Erro ao salvar");
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/categories/${id}`);
      toast.success("Categoria removida!");
      fetchCategories();
    } catch {
      toast.error("Erro ao remover categoria");
    }
  }

  function generateSlug(name: string) {
    return name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categorias</h1>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> Nova Categoria
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{cat.icon || "📋"}</span>
                <div>
                  <p className="font-medium text-sm">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{cat.slug}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ background: cat.color || "#6b7280" }} />
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(cat)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(cat.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialog.open} onOpenChange={(o) => setDialog({ open: o })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog.category ? "Editar" : "Nova"} Categoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Nome</Label>
              <Input
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({ ...f, name, slug: dialog.category ? f.slug : generateSlug(name) }));
                }}
                placeholder="Ex: Buraco na Via"
              />
            </div>
            <div className="space-y-1">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder="buraco-na-via" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Ícone (emoji)</Label>
                <Input value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} placeholder="🕳️" />
              </div>
              <div className="space-y-1">
                <Label>Cor</Label>
                <Input type="color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog({ open: false })}>Cancelar</Button>
            <Button onClick={handleSave}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
