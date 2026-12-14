# Mi Planner de Turnos y Compromisos — PWA Personalizada (Cuidadora de Adulto Mayor)

Proyecto independiente desarrollado en estética **Claro / Pastel Planner** sin modificar `turnos-mineria`.

## Requerimientos implementados según boceto de la clienta

1. **Ciclo automático de cuidadora**:
   - Secuencia predeterminada de 6 días: **☀️ Día → ☀️ Día → 🌙 Noche → 🌙 Noche → 🌅 Día Saliente → 🌿 Día Libre** (con selector para indicar en qué día del ciclo va hoy, otros esquemas opcionales y ajuste manual de reemplazos por día).
2. **Casilla de calendario de 4 franjas (fiel a su dibujo)**:
   - **Franja superior:** número de día y **qué turno le toca**.
   - **Franjas centrales:** **múltiples compromisos en la misma casilla**, cada uno con su **propio color pastel diferenciador** (8 colores disponibles + hora opcional).
   - **Franja inferior:** clasificación automática entre **⭐ Feriado**, **📋 Día hábil** y **🌸 Fin de semana**.
3. **Recordatorio el día anterior (notificación)**:
   - Cada compromiso activa por defecto el recordatorio para el día anterior.
   - Incluye barra superior de recordatorios (*Mañana / Hoy*), notificaciones del navegador/PWA con botón de prueba y exportación `.ICS` con alarma `-P1D` al calendario nativo del celular.

## Comandos

```powershell
cd d:\Proyectos\apps\Enlace_Soluciones\agenda-cuidadora-turnos
npm run dev
npm run build
```
