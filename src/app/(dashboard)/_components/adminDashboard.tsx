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
    <div className='bg-transparent w-full h-full'>
      <div className='bg-transparent'>
        <header>

        </header>
        <div className='p-4'>
          <div className='gap-4 bg-white-100'>
            <div className='flex flex-row gap-5 p-5'>
              <div className='flex flex-row gap-2'>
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
            <Separator className='bg-black'/>
            <div className='grid grid-cols-8'>
              <div>

              </div>
              <Card></Card>
              <Card></Card>
              <Card></Card>
              <Card></Card>
              <Card></Card>
              <Card></Card>
              <Card></Card>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}