import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { REGIONS, useStore, type Region } from "@/lib/store";

export function AuthModal() {
  const { authOpen, closeAuth, login, register, t } = useStore();
  const [err, setErr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [region, setRegion] = useState<Region>("Europa");
  return (
    <Dialog open={authOpen} onOpenChange={(o) => { if (!o) closeAuth(); setErr(null); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">i-GAMERS</DialogTitle>
          <DialogDescription>{t("loginRequired")}. Una cuenta solo puede tener una sesión activa.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="login" onValueChange={() => setErr(null)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">{t("login")}</TabsTrigger>
            <TabsTrigger value="register">{t("register")}</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setErr(login(email, pw)); }}>
              <div><Label htmlFor="li-email">Email</Label><Input id="li-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <div><Label htmlFor="li-pw">Contraseña</Label><Input id="li-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} required /></div>
              {err && <p className="text-sm text-destructive">{err}</p>}
              <Button type="submit" className="w-full">{t("login")}</Button>
              <p className="text-xs text-muted-foreground">Cuenta demo: <b>pablo@mail.com</b> / <b>demo1234</b></p>
            </form>
          </TabsContent>
          <TabsContent value="register">
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); setErr(register(name, email, pw, region)); }}>
              <div><Label htmlFor="r-name">Nombre</Label><Input id="r-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label htmlFor="r-email">Email</Label><Input id="r-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <div><Label htmlFor="r-pw">Contraseña</Label><Input id="r-pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
              <div>
                <Label htmlFor="r-region">Región</Label>
                <select id="r-region" value={region} onChange={(e) => setRegion(e.target.value as Region)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              {err && <p className="text-sm text-destructive">{err}</p>}
              <Button type="submit" className="w-full">{t("register")}</Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
