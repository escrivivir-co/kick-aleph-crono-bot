# README Scriptorium — kick-aleph-crono-bot

> **Submódulo**: kick-aleph-crono-bot  
> **Rama de integración**: `integration/beta/scriptorium`  
> **Plugin objetivo**: `kick-stream`  
> **Fecha**: 2025-12-24

---

## Qué es kick-aleph-crono-bot

**Overlay visual HTML/CSS/JS** para streams con:
- Contador regresivo configurable
- Animación Matrix (lluvia de caracteres verdes)
- Controles: Start, Pause, Stop, Reset
- Audio beep al finalizar

### Arquitectura

```
OBS / Streaming Software
    ↓ (Browser Source)
kick-aleph-crono-bot/index.html
    ├── Canvas (Matrix animation)
    ├── Timer Display (HH:MM:SS)
    └── Controls (buttons)
```

**Tecnología**: Vanilla JavaScript, sin frameworks, sin build process.

---

## Integración con Scriptorium

### Rol en el Ecosistema

kick-aleph-crono-bot es un **componente independiente** que:

1. Se **embebe en OBS** como Browser Source
2. **NO se comunica directamente** con Scriptorium (Sprint 1)
3. Puede ser **controlado vía URL params** (duración, colores)
4. **Futura integración** (Sprint 4): API para control desde Scriptorium

### Modo de Uso Actual (Sprint 1)

**Setup en OBS**:
1. Añadir fuente → Browser Source
2. URL: `file:///ruta/absoluta/kick-aleph-crono-bot/index.html`
3. Dimensiones: 1920x1080 (o resolución del stream)
4. Propiedades: Transparent background ✓

**Personalización vía query params**:
```
index.html?duration=600&color=green&speed=medium
```

| Parámetro | Valores | Default |
|-----------|---------|---------|
| `duration` | Segundos (ej: 600 = 10min) | 300 (5min) |
| `color` | green, blue, red, purple | green |
| `speed` | slow, medium, fast | medium |
| `mute` | true, false | false |

---

## Componentes del Overlay

### 1. Canvas Matrix

**Archivo**: `script.js` → función `initMatrix()`

- Dibuja "lluvia" de caracteres japoneses (katakana)
- Efecto estilo "The Matrix"
- Configurable: velocidad, color, densidad

### 2. Timer Display

**Formato**: `HH:MM:SS`

- Countdown de N segundos
- Actualización cada 100ms (precisión)
- Al llegar a 00:00:00 → beep + detener

### 3. Controles

| Botón | Acción |
|-------|--------|
| **Start** | Iniciar cuenta atrás |
| **Pause** | Pausar (puede resumir) |
| **Stop** | Detener y resetear a duración inicial |
| **Reset** | Volver a duración inicial sin detener |

### 4. Audio Beep

**Archivo**: Audio generado con Web Audio API

- Se activa al llegar a 00:00:00
- Frecuencia: 800 Hz, duración: 0.5s
- Desactivable con param `?mute=true`

---

## Mapeo Ontológico

### Integración Futura con Scriptorium

| Componente Crono | Agente Scriptorium | Función |
|------------------|-------------------|---------|
| **Timer control** | `@plugin_ox_kickstream` | Comandos desde chat: "!timer 10:00" |
| **Matrix effect** | `@orangeflag` | Visualización de registro, estética |
| **Audio beep** | N/A | Señal local en stream |

### Casos de Uso

**CU1: Timer desde Chat** (Sprint 4)
```
Chat Kick: "!timer 10:00"
    ↓
kick-aleph-bot recibe comando
    ↓
WebSocket → Scriptorium (plugin kick-stream)
    ↓
Scriptorium envía comando HTTP a overlay
    ↓
kick-aleph-crono-bot recibe: {"action": "start", "duration": 600}
    ↓
Timer inicia en stream
```

**CU2: Control Manual** (Sprint 1)
```
Streamer usa botones en overlay directamente
(sin integración con Scriptorium)
```

---

## Dependencias

### Runtime

| Dependencia | Versión | Propósito |
|-------------|---------|-----------|
| **Navegador moderno** | Chrome/Firefox/Safari | Canvas, Web Audio API |
| **OBS Studio** | >= 28.0 | Browser Source |

**NO requiere**:
- Node.js
- npm
- Build tools
- Servidor web (puede usarse con `file://`)

### Sistema

- **Streaming software**: OBS Studio, Streamlabs OBS, XSplit
- **Resolución**: 1920x1080 recomendada (responsive)

---

## Configuración

### Archivo HTML

**Ubicación**: `kick-aleph-crono-bot/index.html`

**Estructura**:
```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <canvas id="matrix"></canvas>
    <div id="timer-display">05:00</div>
    <div id="controls">
        <button id="start">Start</button>
        <button id="pause">Pause</button>
        <button id="stop">Stop</button>
        <button id="reset">Reset</button>
    </div>
    <script src="script.js"></script>
</body>
</html>
```

### Configuración Default

**Archivo**: `script.js` (líneas iniciales)

```javascript
const DEFAULT_DURATION = 300; // 5 minutos
const MATRIX_COLOR = '#00ff00'; // Verde Matrix
const MATRIX_SPEED = 50; // ms por frame
const BEEP_FREQUENCY = 800; // Hz
const BEEP_DURATION = 0.5; // segundos
```

---

## Instalación

### 1. Clonar Repo

Ya clonado como submódulo en Scriptorium:
```bash
# Ubicación: ALEPH/kick-aleph-crono-bot/
```

### 2. Verificar Archivos

```bash
cd kick-aleph-crono-bot
ls -la
# Esperado:
# index.html
# script.js
# styles.css
# avatar/ (opcional)
```

### 3. Test Local

Abrir en navegador:
```bash
open index.html
# O en Linux: xdg-open index.html
# O en Windows: start index.html
```

Verificar:
- [ ] Canvas con lluvia Matrix visible
- [ ] Timer muestra 05:00
- [ ] Botones Start/Pause/Stop/Reset funcionan
- [ ] Al llegar a 00:00 → beep audible

### 4. Integrar en OBS

**OBS Studio** → Fuentes → Añadir → Browser Source

| Campo | Valor |
|-------|-------|
| **URL** | `file:///ruta/absoluta/kick-aleph-crono-bot/index.html` |
| **Width** | 1920 |
| **Height** | 1080 |
| **FPS** | 30 |
| **Custom CSS** | (vacío) |
| **Shutdown source** | ✓ |
| **Refresh cache** | ✓ |

**Control de capa**:
- Ordenar por encima de la cámara/juego
- Ajustar posición con Transform

---

## Gaps Identificados

### G6: No hay API de control

**Prioridad**: Should  
**Sprint**: 4  
**Problema**: No se puede controlar desde Scriptorium/chat  
**Solución propuesta**:

Añadir mini HTTP server en el overlay:

```javascript
// Escuchar mensajes postMessage desde parent frame
window.addEventListener('message', (event) => {
    if (event.data.action === 'start') {
        startTimer(event.data.duration || DEFAULT_DURATION);
    }
    // pause, stop, reset...
});
```

**Alternativa**: kick-aleph-bot sirve el HTML y expone endpoint `/overlay/command`

```bash
POST http://localhost:9070/overlay/command
{
  "action": "start",
  "duration": 600
}
```

### G8: Integración con Teatro ARG

**Prioridad**: Could  
**Sprint**: 4  
**Problema**: El overlay no está conectado al Teatro transmedia  
**Solución propuesta**:

- El overlay podría mostrar **estadio actual** de una obra
- Integrar con **BOE** de ARG_BOARD para cambiar visual según escena
- Ejemplo: "Estadio 3/12: La Prueba" con timer + Matrix color específico

---

## Personalización

### Cambiar Colores Matrix

**Archivo**: `script.js`

```javascript
// Buscar:
ctx.fillStyle = '#00ff00'; // Verde

// Cambiar a:
ctx.fillStyle = '#00ffff'; // Cyan
ctx.fillStyle = '#ff0000'; // Rojo
ctx.fillStyle = '#ff00ff'; // Magenta
```

### Cambiar Caracteres

**Archivo**: `script.js`

```javascript
// Buscar:
const chars = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ';

// Cambiar a caracteres custom:
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const chars = '01'; // Binario puro
const chars = 'ℵאבגדהוזחטיכלמנסעפצקרשת'; // Hebreo (Aleph theme)
```

### Cambiar Duración Default

**Archivo**: `script.js`

```javascript
// Buscar:
const DEFAULT_DURATION = 300; // 5 min

// Cambiar a:
const DEFAULT_DURATION = 600;  // 10 min
const DEFAULT_DURATION = 1200; // 20 min
```

### Desactivar Audio

**Vía URL**:
```
index.html?mute=true
```

**Vía código** (`script.js`):
```javascript
const MUTE_BEEP = true; // O leer de query param
```

---

## Arquitectura de Integración (Futura)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    KICK CRONO-BOT INTEGRATION                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────┐                                                      │
│  │  KICK.COM  │                                                      │
│  │  (Chat)    │                                                      │
│  └──────┬─────┘                                                      │
│         │ Mensaje: "!timer 10:00"                                    │
│         ▼                                                            │
│  ┌──────────────────┐                                                │
│  │ kick-aleph-bot   │                                                │
│  │ (Node.js)        │                                                │
│  └─────────┬────────┘                                                │
│            │ WebSocket                                               │
│            ▼                                                         │
│  ┌────────────────────────┐                                          │
│  │   SCRIPTORIUM          │                                          │
│  │ ┌────────────────────┐ │                                          │
│  │ │ Plugin kick-stream │ │                                          │
│  │ │ Detecta "!timer"   │ │                                          │
│  │ └────────┬───────────┘ │                                          │
│  └──────────┼─────────────┘                                          │
│             │ HTTP POST                                              │
│             ▼                                                        │
│  ┌────────────────────────┐                                          │
│  │ kick-aleph-crono-bot   │ (HTML overlay en OBS)                   │
│  │ Mini HTTP listener     │                                          │
│  │ → Recibe comando       │                                          │
│  │ → Inicia timer         │                                          │
│  └────────────────────────┘                                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

**Nota**: Esta integración es **opcional** (Sprint 4). El overlay funciona **standalone** en Sprint 1.

---

## Tests de Integración

### Test 1: Overlay Standalone

```bash
# Abrir HTML en navegador
open kick-aleph-crono-bot/index.html

# ✓ Verificar:
# - Matrix animation visible
# - Timer 05:00 visible
# - Botón Start funciona
# - Timer cuenta hacia atrás
# - Al llegar a 00:00 → beep audible
```

### Test 2: Overlay en OBS

```bash
# OBS → Añadir Browser Source
# URL: file:///ruta/kick-aleph-crono-bot/index.html

# ✓ Verificar:
# - Overlay visible en preview
# - Matrix no cubre otros elementos (opacity OK)
# - Timer legible
# - Botones clickables (si frame interactivo ✓)
```

### Test 3: Query Params

```bash
# URL: index.html?duration=120&color=red&speed=fast

# ✓ Verificar:
# - Timer inicia en 02:00
# - Matrix en rojo
# - Animación más rápida
```

### Test 4: Mute

```bash
# URL: index.html?mute=true

# ✓ Verificar:
# - Timer llega a 00:00
# - NO hay beep
```

---

## Troubleshooting

### Matrix no se ve

**Síntoma**: Solo fondo negro, sin lluvia de caracteres  
**Causas**:
- Canvas no inicializado → verificar `script.js` cargado
- Error JavaScript → abrir DevTools (F12) y revisar Console

**Solución**:
```bash
# Abrir HTML en navegador
# F12 → Console
# Buscar errores (rojo)
```

### Timer no cuenta

**Síntoma**: Timer muestra 05:00 pero no baja  
**Causas**:
- Botón Start no clickado
- JavaScript no ejecutado → verificar Console
- setInterval bloqueado → verificar que tab está activa

**Solución**:
```javascript
// En DevTools Console:
startTimer(300); // Forzar inicio
```

### Audio no suena en OBS

**Síntoma**: Timer llega a 00:00 pero sin beep  
**Causas**:
- OBS: "Control audio via OBS" desactivado
- Sistema: Audio de navegador muteado

**Solución**:
```
OBS → Propiedades de Browser Source
→ Control audio via OBS: ✓
→ Restart browser source
```

### Overlay no responde en OBS

**Síntoma**: Botones no clickables  
**Causas**:
- OBS: "Shutdown when not visible" activado
- OBS: Interact mode desactivado

**Solución**:
```
OBS → Click derecho en fuente
→ Interact
→ Ventana se abre con HTML interactivo
→ Clickar botones ahí
```

---

## Próximos Pasos

1. ✅ Documentar overlay e integración (este README)
2. ⏳ (Sprint 4) Añadir mini HTTP server para control remoto
3. ⏳ (Sprint 4) Integrar con plugin kick-stream (comando "!timer")
4. ⏳ (Sprint 4) Conectar con BOE de ARG_BOARD (cambiar visual por escena)
5. ⏳ (Sprint 4) Avatar personalizado (campo `avatar/` ya existe)

---

## Referencias

- **Repositorio**: https://github.com/escrivivir-co/kick-aleph-crono-bot
- **Backlog**: `ARCHIVO/DISCO/BACKLOG_BORRADORES/KICK-ALEPH/01_backlog-borrador.md`
- **Conversación PO-SM**: `ARCHIVO/DISCO/BACKLOG_BORRADORES/KICK-ALEPH/conversacion-po-sm.md`
- **Plugin objetivo**: `.github/plugins/kick-stream/` (pendiente de crear)
- **Companion bot**: `kick-aleph-bot/README-SCRIPTORIUM.md`

---

## Changelog

| Fecha | Cambio | Autor |
|-------|--------|-------|
| 2025-12-24 | Crear README-SCRIPTORIUM.md | @aleph |
| 2025-12-24 | Documentar overlay standalone + integración futura | @aleph |
| 2025-12-24 | Identificar gaps G6 (API control) y G8 (Teatro) | @aleph |
