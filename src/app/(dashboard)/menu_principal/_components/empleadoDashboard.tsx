"use client"

import { useEffect, useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button'
import { AttendanceCalendar } from '@/components/shared/attendanceCalendar';

export function EmpleadoDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  return (
    <div className='w-full relative z-10 space-y-3 md:p-10 p-5'>
      <header className='flex flex-row justify-between items-start gap-4'>
        <div className='space-y-1'>
          <h1 className='text-2xl font-extrabold tracking-tighter uppercase text-blue-900'>
            Control de Asistencia
          </h1>
          <p className='text-sm text-slate-500'>Bienvenido, <span className='font-black text-[#0061bd]'>Keneth David</span></p>
        </div>
        <div className='text-right'>
          <p className='text-2xl font-bold text-blue-900 tabular-nums'>
            {currentTime.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </p>
          <p className='text-sm text-slate-500 capitalize'>
            {currentTime.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </header>
      <Separator className='bg-black' />

      <section className='bg-white/20 backdrop-blur-md flex flex-wrap rounded-md px-4 gap-4 items-stretch md:p-2 w-full'>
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
              <Button className='bg-white flex-1 text-black font-light h-[71px] w-auto 2xl:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Documentos</Button>
              <Button className='bg-white  flex-1 text-black font-light h-[71px] w-auto 2xl:w-[180px] uppercase rounded-xl shadow-sm hover:bg-gray-50'>Rec. Honorarios</Button>
            </div>
          </div>
        </div>

        <Separator className='bg-black/25' />

        <div className=' grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-8 gap-4 p-5 w-full '>
          <div className='relative flex justify-center flex-col p-5 gap-2 transition-all'>
            <div className='relative flex items-center gap-1'>
              <h2 className='font-black text-4xl text-blue-500 z-10'>
                RE<br className='hidden md:block' />GIS<br className='hidden md:block' />TROS
              </h2>
              <br />
              <h3 className='md:absolute relative text-black font-black tracking-tighter md:italic text-4xl  md:text-4xl lg:text-5xl xl:text-6xl transition-all'>HOY</h3>
            </div>
            <p className='text-xs font-light'>20 de febrero de 2026</p>
          </div>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">ENTRADA</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Inicio Break</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Fin Break</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Inicio Almuerzo</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Fin Almuerzo</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Salida</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
          <Card className='flex h-full min-h-[150px] p-3'>
            <CardHeader className="p-3 pb-0">
              <CardTitle className="text-center text-xs md:text-sm font-bold uppercase">Baño</CardTitle>
            </CardHeader>
            <Separator className='bg-black' />
            <CardContent className='flex-1 flex items-center justify-center p-3"'>
              <p className="text-[10px] md:text-xs text-center text-muted-foreground leading-tight">No hay registros que mostrar </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className='w-full flex flex-col lg:flex-row gap-6 mt-6 items-stretch'>

        {/* 2. COLUMNA ESTADÍSTICAS: Añadimos h-full y flex-1 interno */}
        <div className='w-full lg:w-[300px] 2xl:w-[350px] flex flex-col gap-3 p-7 backdrop-blur-md bg-white/20 rounded-md shadow-xl'>
          <h2 className="text-sky-500 font-black text-2xl uppercase leading-tight">
            Estadísticas del <br />
            <div className='flex flex-row justify-between items-center'>
              <p>mes</p>
              <span className="text-xs font-light capitalize text-black">February 2026</span>
            </div>
          </h2>

          <Separator className='bg-black/20' />

          {/* justify-between aquí hará que las tarjetas ocupen todo el alto disponible */}
          <div className='flex flex-col gap-3 flex-1 justify-between'>
            {['Asistencias', 'Puntualidad', 'Tardanza', 'Faltas', 'Tiempo Tardanza', 'Exceso de baño'].map((label, index) => (
              <Card key={index} className="flex flex-row h-full items-center justify-between px-10 bg-white/80 shadow-sm border-none rounded-xl">
                <span className="text-gray-500 text-sm font-medium uppercase">{label}</span>
                <span className="text-blue-900 font-bold text-xl">
                  {label === 'Faltas' ? '14' : label.includes('Tiempo') || label.includes('Exceso') ? '00:00' : '0'}
                </span>
              </Card>
            ))}
          </div>
        </div>

        {/* 3. COLUMNA CALENDARIO: Ya es flex-1, así que mandará sobre el alto total */}
        <div className='flex-1 w-full bg-white/20 backdrop-blur-md rounded-md overflow-hidden p-4 md:p-6'>
          <div className="flex-1 w-full h-full">
            <AttendanceCalendar />
          </div>
        </div>

      </section>
    </div>
  );
}