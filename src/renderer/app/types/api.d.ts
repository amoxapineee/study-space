// entities
export interface Subject {
  id: number;
  title: string;
  teacher: string | null;
  semester: string | null;
  color: string | null;
  isDummy: boolean;
  createdAt: Date;
}

export interface Work {
  id: number;
  subjectId: number;
  title: string;
  type: 'work' | 'note';
  status: 'in_progress' | 'done';
  deadline: Date | null;
  grade: number | null;
  localPath: string | null;
  isDummy: boolean;
  createdAt: Date;
}

export interface FileItem {
  id: number;
  workId: number;
  filename: string;
  filePath: string;
  createdAt: Date;
}

export interface LinkItem {
  id: number;
  workId: number;
  title: string;
  url: string;
  description: string | null;
  createdAt: Date;
}

export interface ScannedItem {
  name: string;
  isDirectory: boolean;
  path: string;
}

export interface FileStats {
  success: boolean;
  size?: number;
  mtime?: number;
  error?: string;
}

export interface ReadResult {
  success: boolean;
  content?: string;
  error?: string;
}

export interface OperationResult {
  success: boolean;
  error?: string;
}

// window.api

declare global {
  interface Window {
    api: {
      // subjects
      getSubjects: () => Promise<Subject[]>;
      getSubjectById: (id: number) => Promise<Subject | undefined>;
      createSubject: (data: {
        title: string;
        teacher?: string;
        semester?: string;
        color?: string;
      }) => Promise<Subject>;
      deleteSubject: (id: number) => Promise<void>;

      // works
      getWorksBySubject: (subjectId: number) => Promise<Work[]>;
      getNotesBySubject: (subjectId: number) => Promise<Work[]>;
      getDummyWork: (subjectId: number) => Promise<Work | undefined>;
      getWorkById: (id: number) => Promise<Work | undefined>;
      createWork: (data: {
        subjectId: number;
        title: string;
        type: 'work' | 'note';
        deadline?: number;
        localPath?: string;
      }) => Promise<Work>;
      deleteWork: (id: number) => Promise<void>;

      // files
      getFilesByWork: (workId: number) => Promise<FileItem[]>;
      getFileById: (id: number) => Promise<FileItem | undefined>;
      attachFiles: (workId: number) => Promise<FileItem[]>;
      deleteFile: (id: number) => Promise<void>;

      // links
      getLinksByWork: (workId: number) => Promise<LinkItem[]>;
      getLinkById: (id: number) => Promise<LinkItem | undefined>;
      createLink: (data: {
        workId: number;
        title: string;
        url: string;
        description?: string;
      }) => Promise<LinkItem>;
      deleteLink: (id: number) => Promise<void>;
      openLink: (url: string) => Promise<OperationResult>;

      // filesystem
      selectFolder: () => Promise<string | null>;
      scanFolder: (folderPath: string) => Promise<ScannedItem[]>;
      readFirstLines: (filePath: string, lines?: number) => Promise<ReadResult>;
      openPath: (targetPath: string) => Promise<OperationResult>;
      getFileStats: (filePath: string) => Promise<FileStats>;
    };
  }
}

export {};
