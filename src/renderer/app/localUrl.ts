/** Строит URL локального файла для протокола local://. */
export function localFileUrl(filePath: string) {
  return `local://file?path=${encodeURIComponent(filePath)}`;
}
