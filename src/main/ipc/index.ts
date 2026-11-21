import { registerFsIpc } from "./fs"
import { registerDbIpc } from "./db";

export const registerAllIpc = () => {
  registerFsIpc();
  registerDbIpc();
}
