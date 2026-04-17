import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
        
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <img src="images/logoMajo.png"
              alt="Image"
              className="h-15 w-45 mb-8"
            />

          <h1 className="text-2xl font-bold">Inicio de Sesión</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Bienvenido a MajoCovisians
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">USUARIO</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="@gmail.com"
            required
            className="bg-background"
          />
        </Field>
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">CONTRASEÑA</FieldLabel>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="......."
            required
            className="bg-background"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox id="remenber" />
              <span className="text-sm">Recuerdame</span>
            </label>
          <a href="#" 
          className="text-sm hover:underline">¿Olvidaste tu contraseña?</a>
          </div>
        </Field>
        <Field>
          <Button type="submit">Iniciar sesión</Button>
        </Field>
        <Field>
          <FieldDescription className="text-center mt-2">
            ¿No tienes cuenta?{" "}
            <a href="#" className="font-medium text-primary hover:underline">
              Regístrate
            </a>
          </FieldDescription>
        </Field>
        
        <div className="flex flex-col items-center gap-6 mt-6">
          <div className="flex items-center gap-6">
            <a 
              href="https://www.facebook.com/Majocovisiangroup/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-muted-foreground hover:text-[#1877F2] transition-colors"
              title="Facebook"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a 
              href="https://www.instagram.com/majocovisian/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-muted-foreground hover:text-[#E4405F] transition-colors"
              title="Instagram"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
            </a>
            <a 
              href="https://www.tiktok.com/@majocovisiangroup" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-muted-foreground hover:text-black dark:hover:text-white transition-colors"
              title="TikTok"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
            </a>
          </div>

          <div className="text-center mt-[-10px]">
            <p className="text-[10px] text-muted-foreground/60 leading-tight">
              © 2021. - 2026 Majooooooooo<br />Opay
            </p>
          </div>
        </div>
      </FieldGroup>
    </form>
  )
}
