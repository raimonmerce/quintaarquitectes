import type { Project } from '../types'

const imagePaths = [
  '/src/assets/png/projects/urquinaona1.jpg',
  '/src/assets/png/projects/urquinaona2.jpg',
  '/src/assets/png/projects/urquinaona3.jpg',
  '/src/assets/png/projects/urquinaona4.jpg',
  '/src/assets/png/projects/urquinaona5.jpg',
]

const projectKeys = [
  'urquinaona1',
  'urquinaona2',
  'urquinaona3',
  'urquinaona4',
  'urquinaona5',
  'urquinaona6',
] as const

const projects = Object.fromEntries(
  projectKeys.map((key) => [
    key,
    {
      key,
      name: `projects.${key}.name`,
      description: `projects.${key}.description`,
      thumbnail: imagePaths[0],
      images: imagePaths,
      date: 2023,
      type: 'private',
      location: `projects.${key}.location`,
      state: 'done',
    } satisfies Project,
  ]),
) as Record<string, Project>

export default projects
