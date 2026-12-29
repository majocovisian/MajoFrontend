import { PanelPlantilla } from "@/features/plantillas/components/PanelPlantilla";

export default async function PanelPlantillaPage({ params }: { params: Promise<{ plantilla: string }> }) {
  const { plantilla } = await params;
  return (
    <div className="relative h-full min-h-screen w-full bg-slate-50 dark:bg-background">
      <PanelPlantilla id={Number(plantilla)} />
    </div>
  );
}
