export interface Subject {
  id: number;
  name: string;
  teacher: string | null;
  semester: string | null;
  color: string | null;
  localPath: string | null;
  createdAt: string | null;
}

export interface File {
  name: string;
  isDirectory: boolean;
  path: string;
}

declare global {
  interface Window {
    api: {
      scanFolder: (path: string) => Promise<File[]>;
      getSubjects: () => Promise<Subject[]>;
      getSubjectByID: (id: number) => Promise<Subject>;
      createSubject: (data: Partial<Subject>) => Promise<Subject>;
      deleteSubject: (id: number) => Promise<void>;
    };
  }
}
