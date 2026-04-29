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
import { Ghost } from 'lucide-react';


export function AdminDashboard() {
  return (
    <div className='w-full relative z-10 space-y-3 md:p-1'>
      <header className='flex flex-row justify-between items-start gap-4'>
        <div className='space-y-1'>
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

      <section className='bg-white/20 backdrop-blur-md flex flex-wrap rounded-md px-4 gap-4 items-stretch p-2 md:p-4 w-full'>
        <div className='flex flex-col md:flex-col lg:flex-row w-full p-5 flex-1 items-stretch gap-4 md:gap-4'>
          <div className='grid grid-cols-2 lg:flex w-full lg:w-auto gap-4 m-0 items-stretch md:gap-2'>

            <Button variant='ghost'
              className='aspect-square flex-1 h-[150px] lg:w-[150px] w-full flex-col p-0 uppercase font-light bg-white text-lg rounded-xl shadow-sm hover:bg-white/90'>
              Entrada
            </Button>

            <div className='flex flex-col flex-1 gap-2'>
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Inicio Break</Button>
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Fin Break</Button>
            </div>

            <div className='bg-transparent flex flex-col flex-1 gap-2'>
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Inicio Almuerzo</Button>
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Fin Almuerzo</Button>
            </div>

            <Button variant='ghost'
              className='aspect-square flex-1 h-[150px] w-full lg:w-[150px] flex-col p-0 uppercase font-light bg-white text-lg rounded-xl shadow-sm hover:bg-white/90'>
              Salida
            </Button>

          </div>

          <Separator orientation='vertical' className='bg-black/25 hidden lg:block' />

          <div className='flex flex-row gap-4'>
            <Button variant='ghost'
              className='aspect-square flex-1 h-[150px] lg:w-[150px] flex-col p-0 uppercase font-light bg-white text-lg rounded-xl shadow-sm hover:bg-white/90'>
              Baño
            </Button>

            <Separator orientation='vertical' className='bg-black/25 hidden lg:block' />

            <div className='bg-transparent flex flex-col flex-1 gap-2'>
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Documentos</Button>
              <Button className='bg-white  flex-1 text-black font-light h-[71px] w-auto lg:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Rec. Honorarios</Button>
            </div>
          </div>


        </div>

        <Separator className='bg-black/25 hidden md:block' />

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