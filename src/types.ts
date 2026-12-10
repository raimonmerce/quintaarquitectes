
export type PageType = 'project' | 'contact' | 'about' | 'none';

export type ProjectType = 'public' | 'private';
export type ProjectState = 'done' | 'in-construction' | 'competition';

export interface Project {
    key: string;
    name: string;
    description: string;
    thumbnail: string;
    images: string[];
    location: string;
    date: number;
    type: ProjectType;
    state: ProjectState;
}