import { GrammarLevel } from '../../types/grammar';
import { VocabPack } from '../../types/vocabulary';
import { A1_VOCAB_PACKS } from './a1Vocab';
import { A2_VOCAB_PACKS } from './a2Vocab';
import { B1_VOCAB_PACKS } from './b1Vocab';

export const ALL_VOCAB_PACKS: VocabPack[] = [
  ...A1_VOCAB_PACKS,
  ...A2_VOCAB_PACKS,
  ...B1_VOCAB_PACKS,
];

export const VOCAB_PACKS_BY_LEVEL: Record<GrammarLevel, VocabPack[]> = {
  A1: A1_VOCAB_PACKS,
  A2: A2_VOCAB_PACKS,
  B1: B1_VOCAB_PACKS,
};

export function getVocabCountByLevel(level: GrammarLevel): number {
  return VOCAB_PACKS_BY_LEVEL[level].reduce((sum, p) => sum + p.entries.length, 0);
}
