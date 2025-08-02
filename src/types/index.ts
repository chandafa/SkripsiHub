export type Reference = {
  id: string;
  type: 'doi' | 'manual';
  content: string;
};

export type Revision = {
  timestamp: string;
  content: string;
};

export type Chapter = {
  id: string;
  title: string;
  content: string;
  status: 'empty' | 'in-progress' | 'completed';
  revisions?: Revision[];
};

export interface Thesis {
  id: string;
  title: string;
  abstract: string;
  chapters: Chapter[];
  references: Reference[];
  logo?: string; // data URI
}
