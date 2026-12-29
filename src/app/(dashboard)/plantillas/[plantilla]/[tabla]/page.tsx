import { TablaAdmin } from "@/features/plantillas/components/TablaAdmin";

export default async function TablaPlantillaPage({ params }: { params: Promise<{ plantilla: string; tabla: string }> }) {
  const { plantilla, tabla } = await params;
  return (
    <div className="relative h-full min-h-screen w-full bg-slate-50 dark:bg-background">
      <TablaAdmin idPlantilla={Number(plantilla)} idTabla={Number(tabla)} />
    </div>
  );
}
