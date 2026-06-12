export function Footer() {
  return (
    <footer className="border-t mt-auto py-8 bg-muted/30">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        <p className="font-semibold text-foreground mb-1">📢 Voz do POVO - RO</p>
        <p>Plataforma de denúncias urbanas para moradores de Porto Velho - Rondônia</p>
        <p className="mt-2">© {new Date().getFullYear()} — Todos os direitos reservados</p>
      </div>
    </footer>
  );
}
