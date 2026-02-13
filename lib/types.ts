export interface MemoryFile {
  filename: string;
  type: "long-term" | "daily" | "brain";
  date: string | null;
  size: number;
  modified: string;
  label: string;
  relative?: string | null;
  category?: string;
}

export interface MemoryGroups {
  today: MemoryFile[];
  yesterday: MemoryFile[];
  thisWeek: MemoryFile[];
  thisMonth: MemoryFile[];
  older: Record<string, MemoryFile[]>;
}

export interface MemoryListResponse {
  total: number;
  files: MemoryFile[];
  groups: MemoryGroups;
  brainCategories: string[];
}

export interface MemoryReadResponse {
  filename: string;
  content: string;
  size: number;
  modified: string;
}

export interface SearchResult {
  filename: string;
  type: string;
  line: number;
  text: string;
  context: string;
}

export interface SearchResponse {
  query: string;
  total: number;
  results: SearchResult[];
}

export interface TOCItem {
  level: number;
  text: string;
  id: string;
}
