// Типы импорта ассетов, которые предоставляет Vite.
/// <reference types="@electron-forge/plugin-vite/forge-vite-env" />
declare module '*.css';

declare module '*?url' {
  const src: string;
  export default src;
}
