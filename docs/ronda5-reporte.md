# Ronda 5 — Transformación visual y verificación contractual (prototipo, sin publicar)

Base: `57c873f` (conservado). Motor financiero, fórmulas, tasas, bono.js, PDF y persistencia: sin cambios (regresión de 7 escenarios contra `d7b2de1` idéntica).

## Hecho
- Escenario oscuro azul marino/dorado con profundidad; panel lateral claro para leer y capturar. Pasos inferiores con estado activo dorado. Una sola pantalla estable.
- Revelación progresiva: paso 0 sin resultados; la curva del motor se dibuja solo hasta el paso actual y los ejes en pesos aparecen en «Tu retiro».
- Flexibilidad: 5 opciones (Pausar, Aportar más, Ajustar aportación, Retirar una parte, Pedir prestado) con detalle y cláusula visibles en el lienzo (no en hover).
- Volatilidad: curva educativa con línea de tendencia, cuatro conceptos siempre visibles, clic/teclado/hover, ejemplo $3,000 a $100 = 30 y a $80 = 37.5 participaciones, antes de cargos.
- Tu retiro: capital (pesos de 2055) e ingreso estimado diferenciados. Bono: se distingue lo que se forma de lo que se acreditaría.
- Respaldo Allianz como panel editorial con fuentes primarias fechadas.

## Verificado contra Condiciones Generales OptiMaxx plus Art. 151 (PDF local del repo)
| Tema | Cláusula | Resultado |
|---|---|---|
| Pausa: póliza vigente sin bono; descanso hasta 12 meses una sola vez | 3.7, 3.8 | Texto anterior («pausar hasta 12 meses») corregido |
| Aportaciones adicionales: primero cubren iniciales faltantes | 3.5 | Nuevo texto |
| Subir/bajar aportación pendiente; bajar ajusta el bono | 3.3, 3.6 | Opción «Ajustar» agregada |
| Retiro parcial solo tras plazo inicial, cargo 1 %, sobre fondo sujeto a retiro | 3.10, 3.14.1 | Nuevo texto |
| Préstamo: hasta 50 % del **fondo disponible para retiro** (no «saldo comprometido»), tasa y política de Allianz | 3.16 | Corregido también en support-resources.js |

## Verificado en fuentes oficiales (2026-12-12)
- Allianz Group: ~97 millones de clientes en casi 70 países, al 31-dic-2025 (allianz.com, Products & Services). El valor de 128 millones aparece solo en material de inversionistas de 2025 con otro alcance: no usarlo.
- AM Best afirmó el 27-mar-2026 FSR A+ (Superior) de Allianz México (comunicado en Business Wire; no se pudo abrir el original desde este equipo: confirmado por buscador con texto del comunicado). Conviene abrir el enlace una vez antes de presentarlo.

## Limitaciones pendientes
1. Art. 93: CG del Art. 93 no se revisaron cláusula por cláusula; los textos de flexibilidad se verificaron contra el Art. 151.
2. Mínimo de la aportación «adicional» y mínimo de retiro parcial dependen de políticas administrativas de Allianz (no fijas en CG).
3. Aspectos jurídicos de seguridad (D05: insolvencia, prelación, fideicomiso) no se afirman en la herramienta.
4. Auditoría Fathom exhaustiva (67 reuniones) no se hizo; no se atribuyen mejoras de conversión.
5. Móvil: funcional, pero el lienzo se desplaza dentro de la página; prioridad baja (se usa en Mac por Meet).
6. No se probó con Meet real ni con personas; capturas locales en Chrome.
7. Faltan por revisar a detalle: ficha de alta, PDF y panel del asesor (cubiertos solo por la regresión existente).

## Rollback
`git reset --hard 57c873f` (o `ace829a` para el estado previo a la sesión).

## Tanda visual final (publicada en el prototipo aislado)
- Cabecera oscura integrada (logo en pastilla clara, sin reducir tamaño; paso activo y botones en dorado).
- «Tu base»: 18 sellos iguales escalonados; sin barras ascendentes ni saldo.
- Movimiento: aparición por opacidad, hover en pasos, opciones y tarjetas; respeta `prefers-reduced-motion`.
- Lienzo vacío con línea de tiempo y marcas a los 60 y 65 años, sin montos.
- Tipografía: cifras doradas con brillo leve, comilla dorada en «Tu porqué».
- Sin tocar lógica financiera: 8 escenarios idénticos al baseline `d7b2de1` (el 8.º se añadió con la tasa de 10 %).
- Flexibilidad rediseñada: centro «Tu estrategia», nodos con iconos de línea dibujados y conexiones; «Empiezas» con frase «Tu primer paso».
- Panel izquierdo oscuro en «Tu número» con «Ajustar escenario» colapsable (solo queda abierto si el asesor lo abre).
- Fiscal («Te devuelven»): tres tarjetas con iconos y flujo; recuperación resaltada. Bono: franja del primer año tenue (corregida la animación que anulaba la opacidad SVG).
- Rendimiento de referencia por defecto: 10 % (decisión de Christian, 2026-12-12; antes 8.8 %). Propuestas ya entregadas no se modifican.
- «Tu porqué»: foto de familia del folleto Allianz como fondo sutil (misma de «Respaldo Allianz»).
- «Tu base»: frase de cierre «Las letras chiquitas de este plan son solo estos 18 meses / Desde la aportación 19, tú decides» (idea de Christian).
- Respuestas a dudas (dinero, PPR, volatilidad, Art. 151/93) abren en vista amplia; el panel izquierdo vuelve a la lista. Biblioteca de respuestas enmarcada con el estilo oscuro/dorado de la herramienta.
- Costos: «tres cargos del plan y uno solo si retiras antes de tiempo»; nota: cifras del folleto, lo cobrado está en la carátula y los topes en las CG.
- Prueba `lienzo-checks.cjs` actualizada para la nueva ruta de respuestas. Suite completa en PASS (commit `fe856a2`).

## No hecho (registrado)
- Prueba en Meet real o con personas; abrir el comunicado original de AM Best.
- CG del Art. 93 no revisadas cláusula por cláusula.
- Lámina de respaldo de Allianz (imagen) dice «más de 70 países»; el panel verificado dice «casi 70». No se alteró la imagen; decisión pendiente de Christian.
- Vista móvil de «Tu porqué» con foto y de la biblioteca no revisada a ojo (solo suite responsive).
