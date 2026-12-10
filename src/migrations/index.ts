import * as migration_20261210_202832_initial_projects from './20261210_202832_initial_projects';

export const migrations = [
  {
    up: migration_20261210_202832_initial_projects.up,
    down: migration_20261210_202832_initial_projects.down,
    name: '20261210_202832_initial_projects'
  },
];
