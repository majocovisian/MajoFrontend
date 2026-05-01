import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export const AttendanceCalendar = () => {
    const daysOfWeek = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

    // Ejemplo de datos para las celdas
    const calendarDays = Array.from({ length: 35 }, (_, i) => ({
        day: i + 1 > 31 ? i - 30 : i + 1,
        isCurrentMonth: i >= 0 && i < 31,
        status: i % 7 === 0 ? "falto" : "asistencia",
        time: "6:48"
    }));

    return (
        <div className="w-full bg-white rounded-md shadow-xl overflow-hidden p-6 ">
            {/* Header del Calendario */}
            <div className="flex items-center gap-4 mb-8">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <ChevronLeft className="h-5 w-5 text-gray-400" />
                </Button>
                <h2 className="text-2xl font-black text-blue-950 uppercase">octubre de 2026</h2>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                </Button>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 mb-2">
                {daysOfWeek.map((day) => (
                    <div key={day} className="text-center text-xs font-bold text-gray-400 pb-4">
                        {day}
                    </div>
                ))}
            </div>

            {/* Grid de días fluido */}
            <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((item, index) => (
                    <div
                        key={index}
                        className={`
              min-h-[100px] md:min-h-[120px] p-2 rounded-xl border border-black-900 transition-all hover:shadow-md
              ${!item.isCurrentMonth ? 'opacity-30' : 'opacity-100'}
            `}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-sm font-bold text-gray-500">{item.day}</span>
                            {/* Indicador de icono opcional pequeño arriba a la derecha */}
                            
                        </div>

                        {/* Renderizado de estados (Barras de colores) */}
                        {item.isCurrentMonth && (
                            <div className="space-y-1">
                                {item.status === "asistencia" ? (
                                    <div className="w-full bg-green-100 border-l-4 border-green-500 p-1 rounded">
                                        <p className="text-[10px] font-bold text-green-700">{item.time}</p>
                                    </div>
                                ) : (
                                    <div className="w-full bg-orange-100 border-l-4 border-orange-400 p-1 rounded">
                                        <p className="text-[10px] font-bold text-orange-700 uppercase">Falto</p>
                                    </div>
                                )}

                                {/* Ejemplo de etiqueta adicional (Familia Mendoza) */}
                                {index === 17 && (
                                    <div className="w-full bg-green-50 p-1 rounded-sm">
                                        <p className="text-[9px] text-green-600 leading-tight">Familia mendoza</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}