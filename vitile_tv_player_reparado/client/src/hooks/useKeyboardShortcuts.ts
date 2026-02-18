import { useEffect, useCallback } from 'react';

export interface KeyboardShortcutActions {
  onPlayPause?: () => void;
  onNextChannel?: () => void;
  onPrevChannel?: () => void;
  onToggleChannelList?: () => void;
  onOpenAddChannel?: () => void;
  onToggleFavorite?: () => void;
  onOpenSearch?: () => void;
  onSelectChannelByNumber?: (index: number) => void;
  onFullscreen?: () => void;
  onMute?: () => void;
}

export function useKeyboardShortcuts(actions: KeyboardShortcutActions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Ignorar si el usuario está escribiendo en un input
      const target = event.target as HTMLElement;
      const isInputActive =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.contentEditable === 'true';

      // Atajos que funcionan incluso en inputs
      if (event.key === 'Escape' && isInputActive) {
        (target as HTMLInputElement).blur();
        return;
      }

      if (isInputActive) return;

      // Números 1-9: Cambiar a canal
      if (event.key >= '1' && event.key <= '9') {
        const index = parseInt(event.key) - 1;
        actions.onSelectChannelByNumber?.(index);
        return;
      }

      // Atajos principales
      switch (event.key.toLowerCase()) {
        case ' ': // Espacio: Play/Pause
          event.preventDefault();
          actions.onPlayPause?.();
          break;

        case 'arrowdown': // Flecha abajo: Siguiente canal
          event.preventDefault();
          actions.onNextChannel?.();
          break;

        case 'arrowup': // Flecha arriba: Canal anterior
          event.preventDefault();
          actions.onPrevChannel?.();
          break;

        case 'm': // M: Abrir/cerrar panel de canales
          event.preventDefault();
          actions.onToggleChannelList?.();
          break;

        case 'a': // A: Agregar canal
          event.preventDefault();
          actions.onOpenAddChannel?.();
          break;

        case 'f': // F: Favorito
          event.preventDefault();
          actions.onToggleFavorite?.();
          break;

        case 's': // S: Búsqueda
          event.preventDefault();
          actions.onOpenSearch?.();
          break;

        case 'f11': // F11: Pantalla completa
          event.preventDefault();
          actions.onFullscreen?.();
          break;

        case 'm': // M: Silenciar (Alt+M)
          if (event.altKey) {
            event.preventDefault();
            actions.onMute?.();
          }
          break;

        default:
          break;
      }
    },
    [actions]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

// Componente para mostrar ayuda de atajos
export const KEYBOARD_SHORTCUTS = [
  { key: '1-9', description: 'Cambiar a los primeros 9 canales' },
  { key: 'Espacio', description: 'Play/Pause' },
  { key: '↑/↓', description: 'Navegar entre canales' },
  { key: 'M', description: 'Abrir/cerrar panel de canales' },
  { key: 'A', description: 'Agregar canal' },
  { key: 'F', description: 'Marcar como favorito' },
  { key: 'S', description: 'Abrir búsqueda' },
  { key: 'F11', description: 'Pantalla completa' },
  { key: 'Escape', description: 'Cerrar panel/modal' },
];
