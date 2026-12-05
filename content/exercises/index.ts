import type { WrittenExercise } from '../../src/engine/written';
import { EXERCISES_PART1 } from './part1';
import { EXERCISES_PART2 } from './part2';

export const WRITTEN_EXERCISES: readonly WrittenExercise[] = [
  ...EXERCISES_PART1,
  ...EXERCISES_PART2,
];
