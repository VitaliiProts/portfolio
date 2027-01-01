import type { ArticleDefinition } from '../types';
import { gestaltTherapyRu } from './gestalt-therapy';
import { bingeEatingVsOvereatingRu } from './binge-eating-vs-overeating';
import { anxietyWhenToGetHelpRu } from './anxiety-when-to-get-help';
import { panicAttackWhatToDoRu } from './panic-attack-what-to-do';
import { intrusiveThoughtsRu } from './intrusive-thoughts';
import { teenAnxietyRu } from './teen-anxiety';
import { eatingDisordersTypesSignsRu } from './eating-disorders-types-signs';
import { bulimiaSignsCausesRu } from './bulimia-signs-causes';
import { howToStopBulimiaRu } from './how-to-stop-bulimia';
import { anorexiaInTeensRu } from './anorexia-in-teens';
import { atypicalAnorexiaRu } from './atypical-anorexia';
import { anorexiaConsequencesRu } from './anorexia-consequences';
import { emotionalEatingRu } from './emotional-eating';
import { eveningOvereatingRu } from './evening-overeating';
import { eatingDisorderRelapseRu } from './eating-disorder-relapse';
import { orthorexiaRu } from './orthorexia';
import { anxiousAttachmentRu } from './anxious-attachment';
import { attachmentStylesRu } from './attachment-styles';
import { eatingDisorderLovedOneRu } from './eating-disorder-loved-one';
import { psychologistPsychotherapistPsychiatristRu } from './psychologist-psychotherapist-psychiatrist';
import { howToChoosePsychologistRu } from './how-to-choose-psychologist';
import { beckDepressionTestRu } from './beck-depression-test';
import { depressionSignsRu } from './depression-signs';
import { anxietyDepressionRu } from './anxiety-depression';
import { gad7ResultsRu } from './gad-7-results';
import { ocdRu } from './ocd';
import { eatingDisorderTreatmentRu } from './eating-disorder-treatment';
import { generalizedAnxietyDisorderRu } from './generalized-anxiety-disorder';
import { anxietyDisordersRu } from './anxiety-disorders';
import { panicAttackCausesRu } from './panic-attack-causes';
import { ocdInChildrenRu } from './ocd-in-children';
import { avoidantAttachmentRu } from './avoidant-attachment';
import { anxiousAvoidantAttachmentRu } from './anxious-avoidant-attachment';
import { eatingDisorderRecoveryRu } from './eating-disorder-recovery';

/**
 * Русские версии статей — те же slug, что и в украинском реестре, и тот же
 * порядок. У каждой свой флаг `published`: статья выходит на русском только
 * после того, как Кристель вычитала именно перевод.
 */
export const articlesRu: readonly ArticleDefinition[] = [
  gestaltTherapyRu,
  bingeEatingVsOvereatingRu,
  anxietyWhenToGetHelpRu,
  panicAttackWhatToDoRu,
  intrusiveThoughtsRu,
  teenAnxietyRu,
  eatingDisordersTypesSignsRu,
  bulimiaSignsCausesRu,
  howToStopBulimiaRu,
  anorexiaInTeensRu,
  atypicalAnorexiaRu,
  anorexiaConsequencesRu,
  emotionalEatingRu,
  eveningOvereatingRu,
  eatingDisorderRelapseRu,
  orthorexiaRu,
  anxiousAttachmentRu,
  attachmentStylesRu,
  eatingDisorderLovedOneRu,
  psychologistPsychotherapistPsychiatristRu,
  howToChoosePsychologistRu,
  beckDepressionTestRu,
  depressionSignsRu,
  anxietyDepressionRu,
  gad7ResultsRu,
  ocdRu,
  eatingDisorderTreatmentRu,
  generalizedAnxietyDisorderRu,
  anxietyDisordersRu,
  panicAttackCausesRu,
  ocdInChildrenRu,
  avoidantAttachmentRu,
  anxiousAvoidantAttachmentRu,
  eatingDisorderRecoveryRu,
];
