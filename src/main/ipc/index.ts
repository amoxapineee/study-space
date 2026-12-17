import { registerFsIpc } from './fs';
import { registerDbIpc } from './db';

/** Регистрирует все IPC-каналы один раз при старте main-процесса. */
export const registerAllIpc = () => {
  registerFsIpc();
  registerDbIpc();
};
