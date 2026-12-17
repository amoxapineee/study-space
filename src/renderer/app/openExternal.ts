import { errorMessage, useNotify } from './notify';

/** Открывает файл или папку и показывает ошибку в общем Snackbar. */
export async function openPath(path: string) {
  try {
    const result = await window.api.openPath(path);
    if (!result.success) {
      useNotify.getState().notify(result.error ?? 'Не удалось открыть');
    }
  } catch (error) {
    useNotify.getState().notify(errorMessage(error));
  }
}

/** Открывает ссылку в браузере и показывает ошибку в общем Snackbar. */
export async function openLink(url: string) {
  try {
    const result = await window.api.openLink(url);
    if (!result.success) {
      useNotify.getState().notify(result.error ?? 'Не удалось открыть ссылку');
    }
  } catch (error) {
    useNotify.getState().notify(errorMessage(error));
  }
}
