import hljs from 'highlight.js';

/**
 * Подсвечивает код по расширению файла.
 * Если язык не найден, используется автоматическое определение highlight.js.
 */
export function highlightText(code: string, extension?: string) {
  try {
    if (extension && hljs.getLanguage(extension)) {
      return hljs.highlight(code, {
        language: extension,
        ignoreIllegals: true,
      }).value;
    }

    return hljs.highlightAuto(code).value;
  } catch {
    return null;
  }
}
