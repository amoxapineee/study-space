import { registerFilesIpc } from "./files";
import { registerLinksIpc } from "./links";
import { registerSubjectsIpc } from "./subjects"
import { registerWorksIpc } from "./works";

export const registerDbIpc = () => {
  registerSubjectsIpc();
  registerWorksIpc();
  registerFilesIpc();
  registerLinksIpc();
};
