# Vitile TV Player

Un reproductor de televisión web minimalista para canales de Argentina basado en la lista M3U de Vitile.

## Características

- **Reproductor de Video Moderno**: Interfaz limpia y oscura con controles flotantes
- **Carga Automática de Canales**: Descarga y parsea la lista M3U de Vitile automáticamente
- **Navegación Intuitiva**: Panel lateral para cambiar entre canales
- **Controles Completos**: Play/Pause, Volumen, Pantalla Completa
- **Diseño Responsivo**: Funciona en escritorio, tablet y móvil
- **Manejo de Errores**: Mensajes claros cuando hay problemas al cargar streams

## Tecnologías

- **React 19**: Framework de interfaz de usuario
- **Tailwind CSS 4**: Estilos y diseño responsivo
- **TypeScript**: Tipado seguro
- **Vite**: Bundler y servidor de desarrollo rápido

## Cómo Usar

### Desarrollo Local

```bash
# Instalar dependencias
pnpm install

# Iniciar servidor de desarrollo
pnpm run dev

# Compilar para producción
pnpm run build
```

### Uso de la Aplicación

1. **Reproducir un Canal**: Haz clic en el botón de play central o en cualquier parte de la pantalla
2. **Cambiar de Canal**: Haz clic en el botón "Canales" en la esquina superior derecha
3. **Controles**: Usa los iconos en la barra inferior para:
   - Play/Pause
   - Silenciar/Activar sonido
   - Pantalla completa

## Estructura del Proyecto

```
client/
├── src/
│   ├── components/
│   │   ├── VideoPlayer.tsx       # Reproductor de video
│   │   └── ChannelList.tsx       # Panel de selección de canales
│   ├── hooks/
│   │   └── useM3UParser.ts       # Hook para parsear M3U
│   ├── lib/
│   │   └── types.ts              # Tipos TypeScript
│   ├── pages/
│   │   └── Home.tsx              # Página principal
│   ├── App.tsx                   # Componente raíz
│   └── index.css                 # Estilos globales
└── index.html                    # HTML principal
```

## Fuente de Datos

La aplicación utiliza la lista M3U de Vitile, que es una colección comunitaria de canales de televisión argentinos. La lista se descarga automáticamente desde:

```
https://gist.githubusercontent.com/frantdse/f6989518c73826ade6734c63c367af4c/raw/
```

## Notas Importantes

### Restricciones CORS

Algunos streams pueden tener restricciones CORS. Si ves un error "Error al cargar el stream", es probable que el stream específico no esté disponible en tu región o tenga restricciones de acceso.

### Compatibilidad de Navegadores

- Chrome/Edge: Soporte completo
- Firefox: Soporte completo
- Safari: Soporte completo (con algunas limitaciones de autoplay)

### Formatos Soportados

El reproductor soporta los siguientes formatos de video:
- HLS (.m3u8)
- MPEG-DASH (.mpd)
- MP4
- WebM

## Personalización

### Cambiar la Fuente de Canales

Edita la URL en `client/src/pages/Home.tsx`:

```typescript
const VITILE_M3U_URL = 'https://tu-url-m3u-aqui.com/lista.m3u';
```

### Modificar Colores

Los colores están definidos en `client/src/index.css`. Busca la sección `:root` para cambiar la paleta:

```css
:root {
  --primary: oklch(0.4 0.3 240); /* Azul vibrante */
  --background: oklch(0.08 0 0); /* Negro profundo */
  /* ... más colores ... */
}
```

## Licencia

MIT

## Créditos

- **Vitile**: Por mantener la lista M3U de canales argentinos
- **React**: Por el framework
- **Tailwind CSS**: Por el sistema de estilos
