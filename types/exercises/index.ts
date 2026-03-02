/**
 * Exercises types registry
 *
 * Важно:
 * - Это единая типовая мапа ExerciseTaskType -> Payload.
 * - Используется фабрикой и компонентами для строгой типизации payload по типу упражнения.
 */

import type { AudioListeningChoicePayloadV1 } from '~/types/exercises/audioListeningChoice';
import type { FillGapsWordBankPayloadV1 } from '~/types/exercises/fillGapsWordBank';
import type { MatchWordsToDefinitionsPayloadV1 } from '~/types/exercises/matchWordsToDefinitions';
import type { MatchWordsToGapsPayloadV1 } from '~/types/exercises/matchWordsToGaps';
import type { MatchWordsToImagesPayloadV1 } from '~/types/exercises/matchWordsToImages';
import type { PictureSpeakingPromptPayloadV1 } from '~/types/exercises/pictureSpeakingPrompt';
import type { ExerciseTaskType } from '~/types/textbooks/builder';

export type ExercisePayloadByType = {
  audio_listening_choice: AudioListeningChoicePayloadV1;
  fill_gaps_from_word_bank: FillGapsWordBankPayloadV1;
  match_words_to_definitions: MatchWordsToDefinitionsPayloadV1;
  match_words_to_gaps: MatchWordsToGapsPayloadV1;
  match_words_to_images: MatchWordsToImagesPayloadV1;
  picture_speaking_prompt: PictureSpeakingPromptPayloadV1;
};

export type ExercisePayload<T extends ExerciseTaskType> = ExercisePayloadByType[T];
