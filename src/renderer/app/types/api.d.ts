// Типы строк, которые main возвращает через IPC.
export interface Subject {
  id: number;
  title: string;
  teacher: string | null;
  semester: string | null;
  isDummy: boolean;
}

/** Работа может быть без статуса, пока её не отредактировали. */
export interface Work {
  id: number;
  subjectId: number;
  title: string;
  status: 'in_progress' | 'done' | null;
  deadline: Date | null;
  grade: number | null;
  localPath: string | null;
  isDummy: boolean;
}

export interface FileItem {
  id: number;
  workId: number;
  filename: string;
  filePath: string;
}

export interface LinkItem {
  id: number;
  workId: number;
  title: string;
  url: string;
  description: string | null;
}

export interface ScannedItem {
  name: string;
  isDirectory: boolean;
  path: string;
}

export interface ReadResult {
  success: boolean;
  content?: string;
  binary?: boolean;
  error?: string;
}

export interface OperationResult {
  success: boolean;
  error?: string;
}

export interface AnalyticsSubject {
  id: number;
  title: string;
  works: number;
  done: number;
  remaining: number;
  overdue: number;
  totalGrade: number;
}

export interface AnalyticsDeadline {
  id: number;
  title: string;
  subjectId: number;
  subjectTitle: string;
  deadline: Date;
}

export interface AnalyticsWork {
  id: number;
  subjectId: number;
  title: string;
  status: 'in_progress' | 'done' | null;
  deadline: Date | null;
  grade: number | null;
}

export interface AnalyticsData {
  totals: {
    subjects: number;
    works: number;
    done: number;
    remaining: number;
    overdue: number;
  };
  subjects: AnalyticsSubject[];
  deadlines: AnalyticsDeadline[];
  works: AnalyticsWork[];
}

// Типизированный мост, опубликованный preload-скриптом.
declare global {
  interface Window {
    api: {
      getSubjects: () => Promise<Subject[]>;
      createSubject: (data: {
        title: string;
        teacher?: string;
        semester?: string;
      }) => Promise<Subject>;
      updateSubject: (
        id: number,
        data: {
          title: string;
          teacher?: string | null;
          semester?: string | null;
        },
      ) => Promise<Subject>;
      deleteSubject: (id: number) => Promise<void>;

      getWorksBySubject: (subjectId: number) => Promise<Work[]>;
      getDummyWork: (subjectId: number) => Promise<Work | undefined>;
      getWorkById: (id: number) => Promise<Work | undefined>;
      createWork: (data: {
        subjectId: number;
        title: string;
        deadline?: number;
        localPath?: string;
      }) => Promise<Work>;
      updateWork: (
        id: number,
        data: {
          title: string;
          status?: 'in_progress' | 'done' | null;
          grade?: number | null;
          deadline?: number | null;
          localPath?: string | null;
        },
      ) => Promise<Work>;
      deleteWork: (id: number) => Promise<void>;

      getFilesByWork: (workId: number) => Promise<FileItem[]>;
      attachFiles: (workId: number) => Promise<FileItem[]>;
      deleteFile: (id: number) => Promise<void>;

      getLinksByWork: (workId: number) => Promise<LinkItem[]>;
      createLink: (data: {
        workId: number;
        title: string;
        url: string;
        description?: string;
      }) => Promise<LinkItem>;
      updateLink: (
        id: number,
        data: { title: string; url: string; description?: string | null },
      ) => Promise<LinkItem>;
      deleteLink: (id: number) => Promise<void>;
      openLink: (url: string) => Promise<OperationResult>;

      getAnalytics: () => Promise<AnalyticsData>;

      selectFolder: () => Promise<string | null>;
      scanFolder: (folderPath: string) => Promise<ScannedItem[]>;
      readFirstLines: (filePath: string, lines?: number) => Promise<ReadResult>;
      openPath: (targetPath: string) => Promise<OperationResult>;
      showItemInFolder: (targetPath: string) => Promise<void>;
    };
  }
}

export {};
