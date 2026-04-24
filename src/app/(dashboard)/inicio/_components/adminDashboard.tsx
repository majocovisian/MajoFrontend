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
    <div className='w-full flex flex-col relative z-10 space-y-3'>
      <header className='flex flex-col md:flex-row justify-between items-start space-y-4'>
        <div className='space-y-1 md:text-left m-0'>
          <h1 className='text-2xl font-extrabold tracking-tighter uppercase text-blue-900'>
            Menú Principal
          </h1>
          <p className='text-sm'>Bienvenido, Keneth David </p>
        </div>
        <div className='text-left md:text-right space-y-1'>
          <p className='text-2xl font-bold text-blue-900'>
            9:00 AM
          </p>
          <p className='text-sm'>20 Febrero del 2026</p>
        </div>
      </header>

      <Separator className='bg-black' />

      <section className='bg-white/50 flex flex-col rounded-lg'>
        <div className='flex flex-col md:flex-row space-y-5 p-5 space-x-5'>
          <div className='grid grid-cols-2 lg:flex lg:flex-row gap-4 w-full lg:w-auto'>    
                      
          <Card className='bg-transparent border-none'>
            <Button>Entrada</Button>
          </Card>

            <Card className='bg-trasparent' >
              <Button>Inicio Break</Button>
              <Button>Fin Break</Button>
            </Card>

            <Card className='bg-transparent'>
              <Button>Inicio Almuerzo</Button>
              <Button>Fin Almuerzo</Button>
            </Card>

            <Card className='bg-transparent'>
              <Button>Salida</Button>
            </Card>

            <Separator orientation='vertical' className='bg-black' />

            <Card className='bg-transparent'>
              <Button>Baño</Button>
            </Card>

            <Separator orientation='vertical' className='bg-black' />

            <Card className='bg-transparent'>
              <Button>Documentos</Button>
              <Button>Rec. Honorarios</Button>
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