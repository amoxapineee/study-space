import { registerAnalyticsIpc } from './analytics';
import { registerFilesIpc } from './files';
import { registerLinksIpc } from './links';
import { registerSubjectsIpc } from './subjects';
import { registerWorksIpc } from './works';

/** Подключает все обработчики запросов к базе. */
export const registerDbIpc = () => {
  registerSubjectsIpc();
  registerWorksIpc();
  registerAnalyticsIpc();
  registerFilesIpc();
  registerLinksIpc();
};
