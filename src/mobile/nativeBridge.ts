import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function initNativeMobileUi(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0e151d' });
  } catch {
    // Ignore on platforms where StatusBar plugin is unavailable
  }
}

export function registerAndroidBackHandler(onBack: () => boolean): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};
  let removed = false;
  let handle: { remove: () => Promise<void> } | null = null;

  void CapApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      void CapApp.minimizeApp();
    }
  }).then((h) => {
    if (removed) {
      void h.remove();
    } else {
      handle = h;
    }
  });

  return () => {
    removed = true;
    if (handle) {
      void handle.remove();
    }
  };
}
