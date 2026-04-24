"use client"

import {
  Card,
  CardHeader,
  CardTitle,
  CardFooter,
  CardAction,
  CardDescription,
  CardContent
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button'


export function AdminDashboard() {
  return (
    <div className='w-full relative z-10 space-y-3 md:p-1'>
      <header className='flex flex-col md:flex-row justify-between items-start gap-4'>
        <div className='space-y-1'>
          <h1 className='text-2xl font-extrabold tracking-tighter uppercase text-blue-900'>
            Menú Principal
          </h1>
          <p className='text-sm'>Bienvenido, Keneth David </p>
        </div>
        <div className='text-right'>
          <p className='text-2xl font-bold text-blue-900'>
            9:00 AM
          </p>
          <p className='text-sm'>20 Febrero del 2026</p>
        </div>
      </header>
      <Separator className='bg-black' />

      <section className='bg-white-100'>
        <div className='grid grid-cols-1 md:grid-cols-6 space-y-5 p-5'>
          <div className='grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4'>
            <Card className='bg-transparent border-transparent'>
              <CardContent className='flex flex-col justify-center'>
                <Button>Entrada</Button>
              </CardContent>
            </Card>
            <Card className='bg-trasparent' >
              <CardContent className='flex flex-col justify-center gap-4'>
                <Button>Inicio Break</Button>
                <Button>Fin Break</Button>
              </CardContent>
            </Card>
            <Card className='bg-transparent'>
              <CardContent className='flex flex-col gap-4'>
                <Button>Inicio Almuerzo</Button>
                <Button>Fin Almuerzo</Button>
              </CardContent>
            </Card>
            <Card className='bg-transparent'>
              <CardContent>
                <Button>Salida</Button>
              </CardContent>
            </Card>
          </div>
          <Separator orientation='vertical' className='bg-black' />
          <div>
            <Card className='bg-transparent'>
              <CardContent>
                <Button>Baño</Button>
              </CardContent>
            </Card>
          </div>
          <Separator orientation='vertical' className='bg-black' />
          <div>
            <Card className='bg-transparent'>
              <CardContent className='flex flex-col gap-4'>
                <Button>Documentos</Button>
                <Button>Rec. Honorarios</Button>
              </CardContent>
            </Card>
          </div>
        </div>
        <Separator className='bg-black' />
        <div className='grid grid-cols-8 gap-5 p-5'>
          <div>

          </div>
          <Card>
            <CardHeader>
              <CardTitle>ENTRADA</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>INICIO BREAK</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>FIN BREAK</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>INICIO ALMUERZO</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>FIN ALMUERZO</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>BAÑO</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>SALIDA</CardTitle>
            </CardHeader>
            <Separator />
            <CardContent>
              <p>No hay registros que mostrar </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}