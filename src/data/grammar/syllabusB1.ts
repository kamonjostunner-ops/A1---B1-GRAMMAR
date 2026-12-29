import { GrammarTopic } from '../../types/grammar';
import { TopicSyllabusEnrichment } from './syllabusTypes';

export const B1_SYLLABUS_ENRICHMENT: Record<string, TopicSyllabusEnrichment> = {
  'b1-01': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #46, #47, #73, #83',
    prerequisitesEn: 'Nominative, Accusative, Dative, and Genitive introduction from A2.',
    prerequisitesDe: 'Nominativ, Akkusativ, Dativ und Genitiv-Einführung aus A2.',
    learningObjectivesEn: [
      'Master Genitive articles, noun endings (-(e)s), and formal Genitive prepositions (wegen, trotz, während, statt/anstatt, innerhalb, außerhalb, aufgrund).',
      'Recognise and decline weak masculine nouns (N-Declension) accurately in Akk., Dat., and Gen. singular and plural.',
    ],
    learningObjectivesDe: [
      'Genitivartikel, Nomenendungen (-(e)s) und Genitivpräpositionen (wegen, trotz, während, statt/anstatt, innerhalb, außerhalb, aufgrund) sicher beherrschen.',
      'Schwache maskuline Nomen (N-Deklination) im Akkusativ, Dativ, Genitiv und Plural fehlerfrei deklinieren.',
    ],
    comparisonEn: 'Most German nouns only add endings in Dative plural (-n) and Genitive singular (-(e)s). N-Declension masculine nouns are an important exception: they take -(e)n in EVERY case except Nominative singular.',
    comparisonDe: 'Bei der N-Deklination erhalten bestimmte maskuline Nomen in ALLEN Kasus außer dem Nominativ Singular die Endung -(e)n.',
    practicalApplicationEn: [
      'Writing formal letters and B1 essays using wegen, trotz, aufgrund, innerhalb, and außerhalb.',
      'Talking accurately about professions and people (den Kunden, dem Kollegen, des Studenten, einen Journalisten).',
    ],
    practicalApplicationDe: [
      'Formelle Briefe und B1-Texte mit wegen, trotz, aufgrund, innerhalb und außerhalb verfassen.',
      'Berufe und Personen fehlerfrei deklinieren (den Kunden, dem Kollegen, des Studenten).',
    ],
    revisionChecklistEn: [
      'I add -(e)s to masculine/neuter Genitive nouns (except N-declension nouns, which take -(e)n).',
      'I recognise common N-declension groups: -e (Junge, Kollege, Kunde), -ant/-ent/-ist (Student, Journalist), plus Mensch, Nachbar, Herr.',
    ],
    revisionChecklistDe: [
      'Ich hänge -(e)s an maskuline/neutrale Genitivnomen (Ausnahme: N-Deklination mit -(e)n).',
      'Ich erkenne die N-Deklination an Endungen wie -e, -ant, -ent, -ist sowie Mensch, Nachbar, Herr.',
    ],
    subtopicAdditions: [
      {
        number: '1.3',
        titleEn: 'N-Declension (Weak Masculine Nouns)',
        titleDe: 'N-Deklination (schwache maskuline Nomen)',
        syllabusTags: ['#83 N-Declension'],
        explanationEn: 'A core group of masculine nouns (almost always living beings—people and animals—ending in -e, -ant, -ent, -ist, -oge, -at, plus exceptions like Herr, Mensch, Nachbar, Name, Gedanke, Buchstabe) add -(e)n in ALL cases except Nominative singular! Watch "Herr" (singular: Herrn; plural: Herren) and the "-ns" Genitive exceptions (des Namens, des Herzens, des Gedankens).',
        explanationDe: 'Viele maskuline Nomen (meist Personen/Tiere mit Endung -e, -ant, -ent, -ist, -oge, -at sowie Herr, Mensch, Nachbar, Name, Gedanke, Buchstabe) erhalten in ALLEN Kasus außer dem Nominativ Singular die Endung -(e)n. Besonderheit: der Herr → den/dem/des Herrn (Plural: die Herren) und Genitiv -ns bei Name/Herz/Gedanke.',
        tables: [
          {
            titleEn: 'N-Declension Patterns & Classic Exceptions (Syllabus #83)',
            titleDe: 'Muster und Ausnahmen der N-Deklination (#83)',
            headers: ['Nom. Sing.', 'Akk. Sing.', 'Dat. Sing.', 'Gen. Sing.', 'Plural'],
            rows: [
              ['der Junge', 'den Jungen', 'dem Jungen', 'des Jungen', 'die Jungen'],
              ['der Kollege', 'den Kollegen', 'dem Kollegen', 'des Kollegen', 'die Kollegen'],
              ['der Student', 'den Studenten', 'dem Studenten', 'des Studenten', 'die Studenten'],
              ['der Mensch', 'den Menschen', 'dem Menschen', 'des Menschen', 'die Menschen'],
              ['der Herr*', 'den Herrn', 'dem Herrn', 'des Herrn', 'die Herren'],
              ['der Name*', 'den Namen', 'dem Namen', 'des Namens', 'die Namen'],
            ],
            captionEn: '*Note: "der Herr" takes -n in singular and -en in plural. "Name/Buchstabe/Gedanke/Herz" take -ns in Genitive singular.',
            captionDe: '*Achtung: „Herr“ hat im Singular -n, im Plural -en; Name/Buchstabe/Gedanke/Herz haben im Genitiv -ns.',
          },
        ],
        examples: [
          { de: 'Ich habe gestern mit dem neuen Kollegen über das Projekt gesprochen.', en: 'Yesterday I spoke with the new colleague about the project.' },
          { de: 'Kennen Sie den Namen dieses Journalisten?', en: 'Do you know the name of this journalist?' },
        ],
        trap: {
          titleEn: 'Forgetting the -n on masculine weak nouns in Accusative/Dative',
          titleDe: 'Fehlendes -n bei N-Deklination',
          wrong: 'Ich frage den Student und helfe dem Kunde.',
          right: 'Ich frage den Studenten und helfe dem Kunden.',
          explanationEn: 'Student, Kunde, Kollege, Junge, Herr, Mensch, and Nachbar always take -(e)n outside Nominative singular.',
          explanationDe: 'Student, Kunde, Kollege, Junge, Herr, Mensch und Nachbar erhalten außerhalb des Nominativ Singular immer -(e)n.',
        },
      },
    ],
  },
  'b1-02': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #66, #67, #71, #72, #87, #88',
    prerequisitesEn: 'Verbs with prepositions, da-/wo-compounds, and modal verbs (A2).',
    prerequisitesDe: 'Verben mit Präpositionen, da-/wo-Wörter und Modalverben (A2).',
    learningObjectivesEn: [
      'Master B1 verb-preposition, adjective-preposition (stolz auf, interessiert an, zufrieden mit, abhängig von), and noun-preposition complements (Interesse an, Angst vor, Freude auf/über).',
      'Understand German verb formation and word families through separable/inseparable prefixes and dual-prefix meaning shifts.',
      'Use Konjunktiv II both for polite requests/advice/present hypotheticals AND past unreal regrets/conditions (hätte/wäre + Partizip II, als ob / als wenn, wenn doch).',
    ],
    learningObjectivesDe: [
      'B1-Verben, Adjektive (stolz auf, interessiert an, zufrieden mit, abhängig von) und Nomen mit fester Präposition (Interesse an, Angst vor, Freude auf/über) beherrschen.',
      'Wortbildung durch trennbare/untrennbare Präfixe sowie Bedeutungswechsel erkennen.',
      'Konjunktiv II für Höflichkeit/Ratschläge/Wünsche sowie für irreale Vergangenheit (hätte/wäre + Partizip II, als ob / als wenn) einsetzen.',
    ],
    comparisonEn: 'In English, past regrets use "would have + participle" ("If I had known, I would have come"). German uses "hätte/wäre + Partizip II" in BOTH halves of the sentence ("Wenn ich das gewusst hätte, wäre ich gekommen.").',
    comparisonDe: 'Im irrealen Vergangenheits-Konjunktiv II steht im Deutschen in BEIDEN Satzteilen hätte/wäre + Partizip II („Wenn ich das gewusst hätte, wäre ich gekommen.“).',
    practicalApplicationEn: [
      'Writing complaint, advice, and apology letters using polite Konjunktiv II (Ich hätte eine Frage / Es wäre nett, wenn Sie … / An Ihrer Stelle würde ich …).',
      'Expressing precise attitudes with adjective and noun complements in B1 Speaking Part 2 presentations.',
    ],
    practicalApplicationDe: [
      'Beschwerde-, Beratungs- und Entschuldigungsbriefe höflich im Konjunktiv II formulieren.',
      'In B1-Präsentationen Meinungen mit festen Präpositionsverbindungen präzise ausdrücken.',
    ],
    revisionChecklistEn: [
      'I match adjective/noun complements with their exact case (Angst vor + Dat., Interesse an + Dat., stolz auf + Akk.).',
      'I use hätte/wäre + Partizip II for unreal past conditions and wishes.',
      'I recognise dual-prefix verbs (übersetzen, umfahren, wiederholen) by syllable stress.',
    ],
    revisionChecklistDe: [
      'Ich kombiniere Adjektiv-/Nomen-Ergänzungen mit dem richtigen Kasus.',
      'Für irreale Vergangenheit nutze ich hätte/wäre + Partizip II.',
      'Doppelt präfigierte Verben (übersetzen, umfahren, wiederholen) unterscheide ich an der Betonung.',
    ],
    subtopicAdditions: [
      {
        number: '2.5',
        titleEn: 'Verb Formation, Word Families & Prefix Meanings',
        titleDe: 'Wortbildung der Verben, Wortfamilien & Präfixbedeutungen',
        syllabusTags: ['#71 Verb Formation'],
        explanationEn: 'Expanding vocabulary at B1 becomes twice as fast once you recognise German prefix families. One base verb like "fahren" or "kommen" generates dozens of meanings via separable/inseparable prefixes—and connects directly to related nouns and adjectives (entscheiden → die Entscheidung → entscheidend).',
        explanationDe: 'Wer Präfixe kennt, erschließt neue B1-Verben sofort aus dem Kontext. Aus einem Grundverb entstehen ganze Wortfamilien mit Nomen und Adjektiven (entscheiden → die Entscheidung → entscheidend).',
        tables: [
          {
            titleEn: 'High-Value Dual-Prefix Verbs (Stress Changes Meaning!)',
            titleDe: 'Doppelpräfixe: Betonung ändert die Bedeutung',
            headers: ['Verb', 'Separable (prefix stressed)', 'Inseparable (stem stressed)'],
            rows: [
              ['übersetzen', 'ÜBERsetzen = ferry across (hat übergesetzt)', 'überSETzen = translate (hat übersetzt)'],
              ['umfahren', 'UMfahren = knock over (hat umgefahren)', 'umFAHren = drive around (hat umfahren)'],
              ['wiederholen', 'WIEDERholen = fetch back (hat wiedergeholt)', 'wiederHOlen = repeat (hat wiederholt)'],
              ['durchsuchen', 'DURCHsuchen = search thoroughly (fig.)', 'durchSUchen = inspect/search a room (hat durchsucht)'],
            ],
          },
        ],
        examples: [
          { de: 'Können Sie diesen Satz bitte noch einmal wiederholen?', en: 'Could you please repeat this sentence once more?', noteEn: 'Inseparable → ich wiederhole / habe wiederholt (NO ge-).', noteDe: 'Untrennbar → kein „ge-“.' },
          { de: 'Er hat den Text vom Englischen ins Deutsche übersetzt.', en: 'He translated the text from English into German.' },
        ],
      },
      {
        number: '2.6',
        titleEn: 'Adjective & Noun + Preposition Complements (Rektion)',
        titleDe: 'Adjektive & Nomen mit Präposition (Rektion)',
        syllabusTags: ['#72 & #87 Verb Valency', '#88 Adj./Noun Complements'],
        explanationEn: 'Just like verbs, many B1 adjectives and nouns require a fixed preposition and case. Learning them together with their verb relatives saves huge effort in B1 Sprachbausteine!',
        explanationDe: 'Viele B1-Adjektive und Nomen verlangen wie Verben eine feste Präposition mit festem Kasus. Am besten lernt man sie als Wortfamilie (sich interessieren für → interessiert an → Interesse an).',
        tables: [
          {
            titleEn: 'Exam-Critical Adjective & Noun Complements (Syllabus #88)',
            titleDe: 'Prüfungsrelevante Adjektiv- & Nomenergänzungen (#88)',
            headers: ['Expression', 'Case', 'Example'],
            rows: [
              ['stolz auf / böse auf / neidisch auf', 'Akk.', 'Sie ist sehr stolz auf ihre Tochter.'],
              ['interessiert an / das Interesse an', 'Dat.', 'Hast du Interesse an einem Praktikum?'],
              ['zufrieden mit / bekannt für', 'Dat. / Akk.', 'Ich bin mit dem Service zufrieden.'],
              ['abhängig von / die Angst vor', 'Dat. / Dat.', 'Er hat Angst vor großen Hunden.'],
              ['verantwortlich für / die Frage nach', 'Akk. / Dat.', 'Wer ist für die Organisation verantwortlich?'],
              ['die Freude auf (future) / über (now)', 'Akk. / Akk.', 'Die Freude auf den Urlaub ist groß.'],
            ],
          },
        ],
        examples: [
          { de: 'Der Erfolg ist stark abhängig von deiner täglichen Übung.', en: 'Success depends heavily on your daily practice.' },
          { de: 'Ich habe großen Respekt vor Menschen, die drei Sprachen sprechen.', en: 'I have great respect for people who speak three languages.' },
        ],
      },
      {
        number: '2.7',
        titleEn: 'Konjunktiv II — Advanced (Past Unreal, Wishes & als ob)',
        titleDe: 'Konjunktiv II — Erweitert (Vergangenheit, Wünsche & als ob)',
        syllabusTags: ['#67 Konjunktiv II Advanced'],
        explanationEn: 'To talk about missed opportunities, regrets, or hypothetical past events, pair Konjunktiv II of haben/sein (hätte / wäre) with Partizip II—always keeping the conjugated verb in Position 2 (or end of a wenn-clause) and Partizip II right before/after as required. Use "wenn doch / wäre … doch" for unreal wishes and "als ob" (+ verb-end) for "as if" comparisons.',
        explanationDe: 'Für Reue, verpasste Chancen und irreale Vergangenheit nutzt man hätte/wäre + Partizip II. Irreale Wünsche verstärkt man mit „wenn doch / nur“, Vergleiche („as if“) mit „als ob“ + Konjunktiv II (Verb am Ende).',
        tables: [
          {
            titleEn: 'Advanced Konjunktiv II Patterns (Syllabus #67)',
            titleDe: 'Erweiterte Konjunktiv-II-Strukturen (#67)',
            headers: ['Use', 'Pattern', 'Example'],
            rows: [
              ['Unreal past condition', 'Wenn + … + P.II hätte/wäre, hätte/wäre … P.II', 'Wenn ich gelernt hätte, hätte ich bestanden.'],
              ['Regret / criticism', 'Ich hätte / du hättest + P.II (sollen)', 'Du hättest mir früher Bescheid sagen sollen!'],
              ['Unreal wish (present)', 'Wenn ich doch/nur … wäre/hätte!', 'Wenn ich doch nur mehr Zeit hätte!'],
              ['Unreal comparison', 'als ob / als wenn + … + K.II', 'Er tut so, als ob er alles wüsste.'],
            ],
          },
        ],
        examples: [
          { de: 'Hätte ich den Zug nicht verpasst, wäre ich pünktlich angekommen.', en: 'If I hadn’t missed the train, I would have arrived on time.', noteEn: 'Omitting "wenn" puts hätte/wäre straight in Position 1!', noteDe: 'Ohne „wenn“ steht hätte/wäre direkt auf Position 1.' },
          { de: 'Wenn das Wetter heute doch nur wärmer wäre!', en: 'If only the weather were warmer today!' },
        ],
      },
    ],
  },
  'b1-03': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #44, #55, #75',
    prerequisitesEn: 'Perfekt, Präteritum, and Futur I from A2.',
    prerequisitesDe: 'Perfekt, Präteritum und Futur I aus A2.',
    learningObjectivesEn: [
      'Sequence past events accurately with Plusquamperfekt (hatte/war + Partizip II) + nachdem.',
      'Use all six German tenses accurately—and recognise Futur II (Extension) for completed future actions or past assumptions.',
    ],
    learningObjectivesDe: [
      'Vergangene Handlungen mit Plusquamperfekt (hatte/war + Partizip II) + nachdem exakt zeitlich ordnen.',
      'Alle sechs Zeitformen sicher überblicken und das Futur II (Erweiterung) erkennen.',
    ],
    comparisonEn: 'German has only one present tense (no "-ing" continuous form) and relies heavily on Perfekt in speech, Präteritum in writing, and Plusquamperfekt strictly for "earlier past" sequences.',
    comparisonDe: 'Das Deutsche kennt keine Verlaufsform (-ing) und nutzt Perfekt vor allem mündlich, Präteritum schriftlich und Plusquamperfekt für die Vorvergangenheit.',
    practicalApplicationEn: [
      'Describing life histories and chained past events clearly in B1 Writing and Speaking.',
      'Understanding news articles, novels, and formal reports written in Präteritum + Plusquamperfekt.',
    ],
    practicalApplicationDe: [
      'Lebensläufe und zeitliche Abfolgen in B1-Texten präzise schildern.',
      'Nachrichtenartikel und Berichte im Präteritum/Plusquamperfekt sicher verstehen.',
    ],
    revisionChecklistEn: [
      'With "nachdem" describing past events, I pair Plusquamperfekt in the nachdem-clause with Präteritum/Perfekt in the main clause.',
      'I can identify Futur II (werden + Partizip II + haben/sein) as recognition/extension grammar.',
    ],
    revisionChecklistDe: [
      'Bei „nachdem“ in der Vergangenheit kombiniere ich Plusquamperfekt mit Präteritum/Perfekt.',
      'Ich erkenne das Futur II (werden + Partizip II + haben/sein) als Erweiterungsthema.',
    ],
    subtopicAdditions: [
      {
        number: '3.3',
        titleEn: 'Complete B1 Tenses Overview & Futur II (Extension)',
        titleDe: 'Gesamtübersicht aller Zeitformen & Futur II (Erweiterung)',
        syllabusTags: ['#75 Tenses Overview'],
        explanationEn: 'This summary table brings all six German tenses together. Note from the Master Syllabus: Futur II (werden + Partizip II + haben/sein) is an enrichment/recognition item at B1—used either for an action completed before a future point or for a confident assumption about the past.',
        explanationDe: 'Diese Tabelle vereint alle sechs deutschen Zeitformen. Das Futur II ist auf B1 ein Erweiterungs-/Erkennungsthema für abgeschlossene Zukunftshandlungen oder Vermutungen über die Vergangenheit.',
        tables: [
          {
            titleEn: 'All 6 German Tenses at a Glance (Syllabus #75)',
            titleDe: 'Alle 6 deutschen Zeitformen auf einen Blick (#75)',
            headers: ['Tense', 'Formula', 'Main Use / Example'],
            rows: [
              ['Präsens', 'Verb (stem + ending)', 'Present & scheduled future: Ich fahre morgen.'],
              ['Perfekt', 'haben/sein + Partizip II', 'Spoken past: Ich habe gut geschlafen.'],
              ['Präteritum', 'Simple past stem', 'Written narrative / sein, haben, modals: Es war kalt.'],
              ['Plusquamperfekt', 'hatte/war + Partizip II', 'Earlier past: … nachdem ich gegessen hatte.'],
              ['Futur I', 'werden + Infinitiv', 'Prediction / promise / assumption: Es wird regnen.'],
              ['Futur II (Ext.)', 'werden + P.II + haben/sein', 'Completed future / past assumption: Er wird es vergessen haben.'],
            ],
          },
        ],
        examples: [
          { de: 'Bis nächsten Freitag werde ich den Bericht fertig geschrieben haben.', en: 'By next Friday I will have finished writing the report.', noteEn: 'Futur II (recognition/extension).', noteDe: 'Futur II (Erweiterung).' },
        ],
      },
    ],
  },
  'b1-04': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #59, #60, #61, #62, #68, #74, #80, #81',
    prerequisitesEn: 'Subordinate clauses, connectors, and relative clause basics (A2).',
    prerequisitesDe: 'Nebensätze, Konnektoren und Relativsatz-Grundlagen (A2).',
    learningObjectivesEn: [
      'Form relative clauses in all 4 cases (incl. Genitive dessen/deren, prepositions, and was/wo for indefinite antecedents/whole clauses).',
      'Embed polite indirect questions using "ob" and W-words with verb-final order.',
      'Analyse complex German sentences using the Sentence-Field Model (Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld).',
      'Use extended infinitive clauses (um…zu, ohne…zu, (an)statt…zu) accurately.',
    ],
    learningObjectivesDe: [
      'Relativsätze in allen 4 Kasus (inkl. dessen/deren, Präpositionen sowie was/wo) bilden.',
      'Höfliche indirekte Fragen mit „ob“ und W-Wörtern (Verb am Ende) formulieren.',
      'Komplexe Sätze mit dem Satzfelder-Modell (Vorfeld, linke Klammer, Mittelfeld, rechte Klammer, Nachfeld) analysieren.',
      'Erweiterte Infinitivsätze (um…zu, ohne…zu, (an)statt…zu) sicher verwenden.',
    ],
    comparisonEn: 'In English, indirect questions keep normal statement order ("Can you tell me where the station is?"). German goes one step further: the verb moves to the very end ("Können Sie mir sagen, wo der Bahnhof ist?").',
    comparisonDe: 'Im Deutschen rückt das konjugierte Verb in indirekten Fragen ganz ans Satzende („Können Sie mir sagen, wo der Bahnhof ist?“).',
    practicalApplicationEn: [
      'Writing well-argued B1 opinion pieces linking contrast, cause, consequence, and condition (obwohl, indem, sodass, falls, dennoch, hingegen, folglich).',
      'Making polite enquiries in hotels, offices, and formal emails (Ich möchte gerne wissen, ob …).',
    ],
    practicalApplicationDe: [
      'Argumentative B1-Texte mit logischen Verknüpfungen (obwohl, indem, sodass, falls, dennoch, hingegen, folglich) schreiben.',
      'Höfliche Nachfragen in E-Mails und Gesprächen (Ich möchte gerne wissen, ob …) formulieren.',
    ],
    revisionChecklistEn: [
      'I use "was" in relative clauses after alles, etwas, nichts, vieles, superlatives, or whole sentences.',
      'I distinguish causal (weil/da/denn/wegen), consecutive (sodass/deshalb/daher/folglich), and concessive (obwohl/trotzdem/dennoch) structures.',
      'I place "zu" between separable prefix and verb (aufzustehen) and omit "zu" after modal verbs.',
    ],
    revisionChecklistDe: [
      'Nach alles, etwas, nichts, vieles, Superlativen oder ganzen Sätzen verwende ich „was“ im Relativsatz.',
      'Ich unterscheide kausale, konsekutive und konzessive Strukturen sauber.',
      'Bei trennbaren Verben steht „zu“ zwischen Präfix und Stamm (aufzustehen).',
    ],
    subtopicAdditions: [
      {
        number: '4.4',
        titleEn: 'Indirect Questions (ob & W-Words)',
        titleDe: 'Indirekte Fragen (ob & W-Wörter)',
        syllabusTags: ['#61 Indirect Questions'],
        explanationEn: 'Embed any question politely after phrases like "Können Sie mir sagen, …?", "Ich weiß nicht, …", or "Darf ich fragen, …?". Yes/No questions become "ob"-clauses; W-questions keep their W-word—and in both cases, put a comma and send the conjugated verb to the END.',
        explanationDe: 'Direkte Fragen bettet man höflich ein (z. B. „Können Sie mir sagen, …?“, „Ich weiß nicht, …“). Ja/Nein-Fragen erhalten „ob“, W-Fragen behalten ihr Fragewort — das konjugierte Verb wandert immer ans Ende.',
        examples: [
          { de: 'Können Sie mir sagen, ob der Zug nach Zürich pünktlich ist?', en: 'Could you tell me whether the train to Zurich is on time?' },
          { de: 'Ich hätte gern gewusst, wann die Anmeldung beginnt.', en: 'I would like to know when registration begins.' },
          { de: 'Niemand weiß, wer den Schlüssel mitgenommen hat.', en: 'Nobody knows who took the key.' },
        ],
      },
      {
        number: '4.5',
        titleEn: 'The German Sentence-Field Model (Satzfelder-Modell)',
        titleDe: 'Das deutsche Satzfelder-Modell (Satzklammer)',
        syllabusTags: ['#59 Complex Sentences', '#81 Sentence Brackets'],
        explanationEn: 'Understanding the five sentence fields demystifies even long B1 newspaper sentences! Every German main clause pivots around its LEFT BRACKET (the conjugated verb in Position 2) and RIGHT BRACKET (infinitives, Partizip II, separable prefixes, or verb clusters). Short comparisons ("als gestern") or heavy relative/dass clauses may sit in the Nachfeld after the right bracket.',
        explanationDe: 'Jeder deutsche Hauptsatz folgt fünf Feldern: Vorfeld (Pos. 1), linke Satzklammer (konjugiertes Verb), Mittelfeld (Objekte, TeKaMoLo, nicht), rechte Satzklammer (Infinitiv, Partizip II, Präfix) und optionales Nachfeld (z. B. Vergleiche mit als/wie oder lange Nebensätze).',
        tables: [
          {
            titleEn: 'Five-Field Sentence Bracket Model (Syllabus #59 & #81)',
            titleDe: 'Fünf-Felder-Modell der Satzklammer (#59 & #81)',
            headers: ['Vorfeld (1 slot)', 'Left Bracket', 'Mittelfeld', 'Right Bracket', 'Nachfeld (opt.)'],
            rows: [
              ['Ich', 'habe', 'gestern im Büro lange', 'gearbeitet.', '—'],
              ['Morgen', 'muss', 'der Brief von dir', 'abgeschickt werden,', 'weil es eilt.'],
              ['Er', 'läuft', 'heute viel schneller', '—', 'als letzte Woche.'],
              ['(Subordinate)', 'weil', 'er den Zug noch', 'erreichen wollte.', '—'],
            ],
          },
        ],
        examples: [
          { de: 'Das Dokument hätte schon gestern unterschrieben werden müssen.', en: 'The document should already have been signed yesterday.', noteEn: 'Notice the multi-verb cluster filling the Right Bracket.', noteDe: 'Verbcluster in der rechten Satzklammer.' },
        ],
      },
      {
        number: '4.6',
        titleEn: 'Extended Infinitive Clauses: um…zu, ohne…zu, (an)statt…zu',
        titleDe: 'Erweiterte Infinitivsätze: um…zu, ohne…zu, (an)statt…zu',
        syllabusTags: ['#68 Infinitive Clauses'],
        explanationEn: 'Beyond "um … zu" (purpose), B1 uses "ohne … zu" (without doing) and "(an)statt … zu" (instead of doing)—all requiring the SAME subject in both clauses. Use "es ist wichtig/schwierig/möglich, … zu + Infinitiv" for general evaluations. If the subjects differ, switch to "ohne dass", "(an)statt dass", or "damit".',
        explanationDe: 'Neben „um … zu“ (Zweck) nutzt man auf B1 „ohne … zu“ (fehlende Handlung) und „(an)statt … zu“ (Alternative) — jeweils bei gleichem Subjekt. Bei verschiedenen Subjekten wechselt man zu „ohne dass“, „(an)statt dass“ bzw. „damit“.',
        tables: [
          {
            titleEn: 'Infinitive Clause Family (Syllabus #68)',
            titleDe: 'Infinitivsätze im Überblick (#68)',
            headers: ['Same Subject (+ zu)', 'Different Subjects (+ dass)', 'Example'],
            rows: [
              ['um … zu (in order to)', 'damit (so that)', 'Er spart, um nach Japan zu reisen.'],
              ['ohne … zu (without)', 'ohne dass', 'Sie ging weg, ohne sich zu verabschieden.'],
              ['(an)statt … zu (instead of)', '(an)statt dass', 'Statt zu lernen, schaut er einen Film.'],
              ['es ist + Adj., … zu', '—', 'Es ist wichtig, jeden Tag zu üben.'],
            ],
          },
        ],
        examples: [
          { de: 'Er hat den Vertrag unterschrieben, ohne ihn genau zu lesen.', en: 'He signed the contract without reading it carefully.' },
          { de: 'Anstatt mit dem Auto zu fahren, nehmen wir heute das Fahrrad.', en: 'Instead of driving, we are taking the bicycle today.' },
        ],
      },
    ],
  },
  'b1-05': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #64, #65',
    prerequisitesEn: 'Present tense Vorgangspassiv (A2 Topic 6) and Partizip II.',
    prerequisitesDe: 'Vorgangspassiv Präsens (A2 Thema 6) und Partizip II.',
    learningObjectivesEn: [
      'Form Vorgangspassiv across Präsens, Präteritum (wurde), Perfekt (ist … worden — NO ge-!), and with modal verbs (muss gemacht werden).',
      'Distinguish Vorgangspassiv (process: werden + P.II) from Zustandspassiv (resulting state: sein + P.II).',
    ],
    learningObjectivesDe: [
      'Vorgangspassiv im Präsens, Präteritum (wurde), Perfekt (ist … worden — ohne ge-!) und mit Modalverben bilden.',
      'Vorgangspassiv (Prozess: werden) sicher vom Zustandspassiv (Ergebnis: sein) unterscheiden.',
    ],
    comparisonEn: 'English uses "is closed" ambiguously for both action and state. German cleanly splits them: "Die Tür wird geschlossen." (being shut right now) vs. "Die Tür ist geschlossen." (already shut/closed).',
    comparisonDe: 'Das Deutsche trennt klar zwischen Prozess („Die Tür wird geschlossen.“) und Ergebnis/Zustand („Die Tür ist geschlossen.“).',
    practicalApplicationEn: [
      'Understanding formal announcements, rules, production steps, and historical facts.',
      'Replacing overused "man" sentences with polished B1 Passive structures in essays.',
    ],
    practicalApplicationDe: [
      'Offizielle Durchsagen, Regeln, Prozesse und historische Fakten verstehen.',
      'In Aufsätzen „man“-Sätze durch elegante Passivstrukturen ersetzen.',
    ],
    revisionChecklistEn: [
      'I always write "worden" (never "geworden") in Perfekt Passive.',
      'I use "wurde + P.II" in Präteritum Passive and "muss + P.II + werden" with modals.',
      'I choose werden for process and sein for resulting state.',
    ],
    revisionChecklistDe: [
      'Im Perfekt Passiv schreibe ich immer „worden“ (nie „geworden“).',
      'Im Präteritum Passiv nutze ich „wurde + P.II“, mit Modalverb „muss + P.II + werden“.',
      'Ich wähle werden für Vorgänge und sein für Zustände.',
    ],
  },
  'b1-06': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #63, #69, #79',
    prerequisitesEn: 'Adjective declension and comparison basics (A2 Topic 5).',
    prerequisitesDe: 'Adjektivdeklination und Komparation (A2 Thema 5).',
    learningObjectivesEn: [
      'Apply strong, weak, and mixed adjective endings across all four cases including after etwas, nichts, viel, wenig, and multiple adjectives.',
      'Use Partizip I (active/ongoing: lachend) and Partizip II (passive/completed: gebacken) as declined adjectives and recognise extended participial modifiers.',
      'Build expanded comparison structures including "je … desto/umso", "genauso … wie", and declined superlative adjectives.',
    ],
    learningObjectivesDe: [
      'Starke, schwache und gemischte Adjektivendungen in allen vier Kasus (auch nach etwas, nichts, viel, wenig und bei mehreren Adjektiven) beherrschen.',
      'Partizip I (aktiv/gleichzeitig) und Partizip II (passiv/abgeschlossen) als Adjektive verwenden.',
      'Erweiterte Vergleichsstrukturen wie „je … desto/umso“, „genauso … wie“ und deklinierte Superlative einsetzen.',
    ],
    comparisonEn: 'In English, a long modifier follows the noun ("the train arriving at 8 pm"). Formal German often packs that entire phrase BEFORE the noun using a participle ("der um 20 Uhr ankommende Zug").',
    comparisonDe: 'Im formellen Deutsch stehen längere Attribute oft VOR dem Nomen als Partizipialkonstruktion („der um 20 Uhr ankommende Zug“).',
    practicalApplicationEn: [
      'Describing people, products, and arguments vividly in B1 essays and presentations.',
      'Expressing proportional cause-and-effect arguments ("Je mehr man übt, desto sicherer spricht man.").',
    ],
    practicalApplicationDe: [
      'Personen, Produkte und Argumente in B1-Texten präzise und anschaulich beschreiben.',
      'Proportionale Zusammenhänge formulieren („Je mehr man übt, desto sicherer spricht man.“).',
    ],
    revisionChecklistEn: [
      'Multiple adjectives before the same noun always share the exact same ending (ein guter, neuer Plan).',
      'With "je … desto", the je-clause is verb-final and the desto-clause puts the comparative adjective + verb straight after desto.',
      'Partizip I adds -d to the infinitive (ongoing/active); Partizip II signals completed/passive.',
    ],
    revisionChecklistDe: [
      'Mehrere Adjektive vor einem Nomen erhalten immer dieselbe Endung (ein guter, neuer Plan).',
      'Bei „je … desto“ steht das Verb im je-Satz am Ende, im desto-Satz direkt nach „desto + Komparativ“.',
      'Partizip I = Infinitiv + -d (laufend/aktiv); Partizip II = abgeschlossen/passiv.',
    ],
    subtopicAdditions: [
      {
        number: '6.3',
        titleEn: 'Comparison Expanded (je … desto/umso & Declined Superlatives)',
        titleDe: 'Erweiterte Vergleiche (je … desto/umso & Superlative)',
        syllabusTags: ['#79 Comparison Expanded'],
        explanationEn: 'For persuasive B1 speaking and writing, upgrade simple comparisons to proportional clauses with "je + Komparativ … (verb-end), desto/umso + Komparativ + verb". Also remember that declined superlatives directly before a noun always carry weak/mixed/strong endings (die beste Idee, mein größter Traum).',
        explanationDe: 'Für überzeugende B1-Argumente nutzt man proportionale Vergleiche mit „je + Komparativ … (Verb am Ende), desto/umso + Komparativ + Verb“. Vor einem Nomen wird der Superlativ normal dekliniert (die beste Idee, mein größter Traum).',
        examples: [
          { de: 'Je früher wir anfangen, desto schneller sind wir fertig.', en: 'The earlier we start, the faster we will be finished.', noteEn: 'Verb-end after "je", Verb directly after "desto schneller".', noteDe: 'Verb am Ende nach „je“, direkt nach „desto + Komparativ“.' },
          { de: 'Das ist genauso wichtig wie eine gute Vorbereitung.', en: 'That is just as important as good preparation.' },
          { de: 'Nach etwas Langem und Schwierigem freue ich mich auf Pause.', en: 'After something long and difficult, I look forward to a break.', noteEn: 'After etwas/nichts/viel/wenig, nominalised adjectives are capitalised!', noteDe: 'Nach etwas/nichts/viel/wenig werden Adjektive großgeschrieben.' },
        ],
      },
    ],
  },
  'b1-07': {
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #70, #76, #77, #78, #82, #89, #90',
    prerequisitesEn: 'Subordinate clauses, negation, pronouns, and basic Konjunktiv I/II.',
    prerequisitesDe: 'Nebensätze, Verneinung, Pronomen sowie Grundlagen Konjunktiv I/II.',
    learningObjectivesEn: [
      'Report statements and questions with dass, ob, W-words, Konjunktiv I, and würde fallback.',
      'Build nouns from verbs and adjectives (nominalisation) using common suffixes (-ung, -heit, -keit, -schaft, -tum, -nis, -er, -in).',
      'Control advanced negation (nicht scope, niemand, nichts, nie, nirgendwo, keineswegs) and impersonal constructions (es gibt, es regnet, es ist wichtig, man).',
      'Apply B1 punctuation and formal writing conventions (commas in subordinate/relative/infinitive clauses, capitalisation, greetings).',
    ],
    learningObjectivesDe: [
      'Aussagen und Fragen mit dass, ob, W-Wörtern, Konjunktiv I und würde wiedergeben.',
      'Verben und Adjektive nominalisieren (-ung, -heit, -keit, -schaft, -tum, -nis, -er, -in).',
      'Erweiterte Verneinung (niemand, nichts, nie, nirgendwo, keineswegs) und unpersönliche Konstruktionen (es / man) beherrschen.',
      'Zeichensetzung (Kommaregeln) und formelle Schreibkonventionen sicher anwenden.',
    ],
    comparisonEn: 'Unlike English (where double negatives are rare in standard style and commas before "that" are omitted), German strictly uses single negation in standard style AND ALWAYS requires a comma before dass, weil, ob, and relative clauses.',
    comparisonDe: 'Im Deutschen stehen vor dass, weil, ob, obwohl und Relativsätzen zwingend Kommas; im Standarddeutschen gibt es keine doppelte Verneinung.',
    practicalApplicationEn: [
      'Writing polished B1 formal letters, complaint emails, and structured opinion essays with zero comma errors.',
      'Summarising texts, news reports, and interviews using indirect speech and cohesive pronoun reference.',
    ],
    practicalApplicationDe: [
      'Fehlerfreie B1-Beschwerdebriefe, formelle E-Mails und Meinungsäußerungen mit korrekter Zeichensetzung verfassen.',
      'Texte, Nachrichten und Interviews mit indirekter Rede und klaren Pronomenbezügen zusammenfassen.',
    ],
    revisionChecklistEn: [
      'I never use double negatives (e.g. "Ich kenne niemanden.", not "nicht niemanden").',
      'I always place a comma before subordinate clauses, relative clauses, and extended infinitive clauses (um/ohne/anstatt…zu).',
      'I know noun-forming suffixes and their fixed genders (die -ung/-heit/-keit/-schaft, das -nis/-tum/-ment).',
    ],
    revisionChecklistDe: [
      'Ich vermeide doppelte Verneinungen („Ich kenne niemanden.“).',
      'Ich setze Kommas vor Nebensätzen, Relativsätzen und erweiterten Infinitivsätzen.',
      'Ich kenne wichtige Nominalisierungssuffixe und ihr festes Genus.',
    ],
    subtopicAdditions: [
      {
        number: '7.3',
        titleEn: 'Advanced Negation & Negative Words (niemand, nichts, nie, nirgendwo)',
        titleDe: 'Erweiterte Verneinung (niemand, nichts, nie, nirgendwo, keineswegs)',
        syllabusTags: ['#78 Negation Advanced'],
        explanationEn: 'At B1, negation goes far beyond nicht and kein. Replace positive indefinite words with their exact negative counterpart—and avoid double negatives (two negative words cancel each other out or sound incorrect in standard German).',
        explanationDe: 'Auf B1 ersetzt man positive Indefinitwörter gezielt durch das passende Negationswort. Im Standarddeutschen wird immer nur EIN Negationswort verwendet.',
        tables: [
          {
            titleEn: 'Positive → Negative Counterparts (Syllabus #78)',
            titleDe: 'Positive → Negative Entsprechungen (#78)',
            headers: ['Positive', 'Negative Counterpart', 'Example'],
            rows: [
              ['jemand (someone)', 'niemand (nobody — Akk. niemanden, Dat. niemandem)', 'Ich habe niemanden gesehen.'],
              ['etwas (something)', 'nichts (nothing)', 'Nichts ist wichtiger als Gesundheit.'],
              ['immer / schon einmal', 'nie / niemals / noch nie', 'Ich war noch nie in der Schweiz.'],
              ['überall / irgendwo', 'nirgendwo / nirgends', 'Ich kann meinen Pass nirgends finden.'],
              ['auf jeden Fall', 'auf keinen Fall / keineswegs', 'Das darf keineswegs passieren.'],
            ],
          },
        ],
        examples: [
          { de: 'Hier wohnt niemand mehr, und man hört nichts.', en: 'Nobody lives here anymore, and you hear nothing.' },
          { de: 'Es stimmt keineswegs, dass ich zu spät gekommen bin.', en: 'It is by no means true that I arrived late.' },
        ],
      },
      {
        number: '7.4',
        titleEn: 'Impersonal Constructions (es / man) & Pronoun Reference',
        titleDe: 'Unpersönliche Ausdrücke (es / man) & Pronomenbezug',
        syllabusTags: ['#77 Pronouns Complete', '#89 Impersonal es', '#90 Pronoun Reference'],
        explanationEn: '"es" works as a formal subject in weather (es regnet), time (es ist 8 Uhr), existence (es gibt + Akk.), and evaluation clauses (es ist wichtig, dass …). Watch word order: when a phrase like "Heute" or "Mir" moves to Position 1, placeholder "es" disappears in constructions like "Mir ist kalt." (NOT "Mir ist es kalt."). For cohesive essays, link sentences with clear personal, demonstrative (der/dieser), relative, and da(r)-pronoun references.',
        explanationDe: '„es“ steht als formales Subjekt bei Wetter, Zeit, „es gibt + Akk.“ und Bewertungen. Bei Inversion entfällt das Platzhalter-„es“ oft („Mir ist kalt.“). Klare Pronomenbezüge (er/sie/es, dieser, darüber) verbinden B1-Texte elegant ohne Wortwiederholung.',
        examples: [
          { de: 'Es freut mich sehr, dass Sie Zeit gefunden haben. / Mir ist heute wirklich kalt.', en: 'I am very glad you found time. / I am really cold today.' },
          { de: 'Der Bericht war sehr ausführlich; ich habe ihn mit Interesse gelesen und stimme ihm völlig zu.', en: 'The report was very detailed; I read it with interest and fully agree with it.' },
        ],
      },
      {
        number: '7.5',
        titleEn: 'Punctuation, Comma Rules & Formal Writing Grammar',
        titleDe: 'Zeichensetzung, Kommaregeln & formelles Schreiben',
        syllabusTags: ['#70 Suffixes', '#82 Punctuation'],
        explanationEn: 'Clean punctuation directly boosts your B1 writing score. Place commas before every subordinate clause, relative clause, and extended infinitive clause (um/ohne/anstatt…zu), between main clauses joined by aber/sondern/denn, and remember German quotation marks sit low-high („Hallo!“).',
        explanationDe: 'Sichere Kommasetzung bringt direkt Punkte im B1-Schreiben: Komma vor jedem Nebensatz, Relativsatz und erweiterten Infinitivsatz (um/ohne/anstatt…zu) sowie vor aber, sondern und denn. Deutsche Anführungszeichen stehen unten–oben („Hallo!“).',
        tables: [
          {
            titleEn: 'Key B1 Comma & Suffix Quick Guide (Syllabus #70 & #82)',
            titleDe: 'Wichtige Kommaregeln & Suffix-Geschlechter (#70 & #82)',
            headers: ['Rule / Suffix', 'Details', 'Example'],
            rows: [
              ['Comma MANDATORY', 'dass, weil, wenn, ob, obwohl, als, rel. clause, um/ohne/anstatt…zu', 'Er kam, obwohl er krank war.'],
              ['Comma NOT required', 'Simple "und / oder" between equal parts (or short bare zu-inf.)', 'Ich lerne Deutsch und Englisch.'],
              ['Noun Suffixes → die', '-ung, -heit, -keit, -schaft, -tion, -ik, -tät', 'die Meinung, die Möglichkeit, die Freundschaft'],
              ['Noun Suffixes → das / der', '-nis, -tum, -chen, -ment (das) · -er, -ling, -ismus (der)', 'das Ergebnis, der Fehler, das Eigentum'],
            ],
          },
        ],
        examples: [
          { de: 'Sehr geehrte Damen und Herren, hiermit möchte ich mich über die Verspätung beschweren.', en: 'Dear Sir or Madam, I am writing to complain about the delay.' },
        ],
      },
    ],
  },
};

export const B1_NEW_TOPICS: GrammarTopic[] = [
  {
    id: 'b1-08',
    level: 'B1',
    topicNumber: 8,
    titleEn: 'B1 Examination Grammar Checklist',
    titleDe: 'B1-Prüfungsgrammatik: Checkliste & Überblick',
    summaryEn: 'Master B1 exam-readiness index uniting all 4 cases, verb-preposition government, complex clauses, passive, Konjunktiv II, participles, nominalisation, and writing punctuation.',
    summaryDe: 'Komplette B1-Prüfungs-Checkliste für Goethe/ÖSD/telc B1: alle 4 Kasus, Rektion, komplexe Sätze, Passiv, Konjunktiv II, Partizipien, Nominalisierung und Zeichensetzung.',
    estimatedMinutes: 15,
    examFocus: true,
    cefrSubLevel: 'B1',
    syllabusRef: 'Syllabus #93 (Exam Checklist)',
    prerequisitesEn: 'Topics B1.1 through B1.7 recommended.',
    prerequisitesDe: 'Themen B1.1 bis B1.7 empfohlen.',
    learningObjectivesEn: [
      'Audit every B1 exam requirement listed in the Master Syllabus (#93).',
      'Spot and eliminate the most expensive B1 Sprachbausteine and Writing errors.',
    ],
    learningObjectivesDe: [
      'Alle B1-Prüfungsanforderungen aus dem Mastersyllabus (#93) gezielt überprüfen.',
      'Die häufigsten Fehler in B1-Sprachbausteinen und im schriftlichen Ausdruck vermeiden.',
    ],
    comparisonEn: 'At B1, examiners look for structural range and control—accurate case/adjective agreement, varied clause connectors, confident use of passive and Konjunktiv II, and clean paragraph punctuation.',
    comparisonDe: 'Auf B1 bewerten Prüfer Strukturvielfalt und Korrektheit: sichere Kasus- und Adjektivendungen, abwechslungsreiche Konnektoren, Passiv, Konjunktiv II und saubere Kommasetzung.',
    practicalApplicationEn: [
      'B1 Writing Tasks 1–3: informal email, online forum opinion post, and formal apology/request letter.',
      'B1 Speaking Part 1–3: planning together, structured 3-minute presentation, and reacting to questions.',
    ],
    practicalApplicationDe: [
      'B1-Schreiben Teil 1–3: persönliche E-Mail, Forumsbeitrag (Meinung), formeller Brief.',
      'B1-Sprechen Teil 1–3: gemeinsam planen, kurze Präsentation und Rückfragen beantworten.',
    ],
    revisionChecklistEn: [
      'I decline articles, pronouns, adjectives, and N-declension nouns accurately in all four cases.',
      'I build complex clauses (relatives incl. dessen/deren/was, indirect questions, um/ohne/anstatt…zu, je…desto).',
      'I master Passive (Präs./Prät./Perfekt/Modal + Zustandspassiv), Konjunktiv II (present & past unreal), Plusquamperfekt, and punctuation.',
    ],
    revisionChecklistDe: [
      'Ich dekliniere Artikel, Pronomen, Adjektive und N-Deklination in allen vier Kasus sicher.',
      'Ich bilde komplexe Sätze (Relativ-, indirekte Frage-, Infinitiv- und je…desto-Sätze).',
      'Ich beherrsche Passiv, Konjunktiv II (Gegenwart & Vergangenheit), Plusquamperfekt und Zeichensetzung.',
    ],
    subtopics: [
      {
        number: '8.1',
        titleEn: 'B1 Complete Exam Mastery Matrix',
        titleDe: 'Gesamtmatrix der B1-Prüfungsgrammatik',
        syllabusTags: ['#93 B1 Exam Checklist'],
        explanationEn: 'Use this final checklist in the days before your Goethe/ÖSD/telc B1 exam to review high-yield grammar structures and double-check common blind spots.',
        explanationDe: 'Nutzen Sie diese Abschluss-Checkliste vor Ihrer Goethe-/ÖSD-/telc-B1-Prüfung zur gezielten Wiederholung.',
        tables: [
          {
            titleEn: 'B1 Examination Grammar Checklist (Syllabus #93)',
            titleDe: 'B1-Prüfungs-Checkliste (#93)',
            headers: ['Grammar Domain', 'Key Structure / Example', 'High-Risk Error to Avoid'],
            rows: [
              ['All 4 Cases & N-Declension', 'wegen des Wetters · dem Kollegen · einen Studenten', 'Missing -(e)s in Gen. or -n in N-decl.'],
              ['Adj. / Noun + Prep. Rektion', 'stolz auf · Interesse an · Angst vor · worauf/darauf', 'Using da-/wo- for people'],
              ['Complex & Indirect Clauses', 'obwohl, sodass, indem, falls · wissen, ob …', 'Confusing obwohl (end) vs. trotzdem (Pos. 1)'],
              ['Relative Clauses (All 4 Cases)', 'dessen/deren · denen · was (alles/nichts)', 'Using "der" instead of "dessen" for possession'],
              ['Tenses & Passive Voice', 'nachdem … hatte · ist gebaut worden · muss gemacht werden', 'Writing "geworden" instead of "worden"'],
              ['Konjunktiv II (Pres. & Past)', 'wäre/hätte/könnte · Wenn ich gewusst hätte, …', 'Double "würde" where hätte/wäre fits'],
              ['Infinitives & Participles', 'um/ohne/(an)statt … zu · der wartende Gast', 'Missing comma before extended zu-infinitive'],
              ['Nominalisation & Negation', 'beim Lesen · niemanden · keineswegs', 'Lowercase verb after beim/zum/das'],
            ],
          },
        ],
        examples: [
          { de: 'Obwohl das Projekt schwierig war, wurde es rechtzeitig abgeschlossen.', en: 'Although the project was difficult, it was completed on time.' },
          { de: 'Je genauer man liest, desto weniger Fehler macht man in der Prüfung.', en: 'The more carefully you read, the fewer mistakes you make in the exam.' },
        ],
      },
    ],
    examTraps: [
      {
        titleEn: 'Top B1 Trap: Perfekt Passive "geworden" & Confusing "obwohl" vs. "trotzdem"',
        titleDe: 'Top-B1-Falle: „geworden“ im Passiv & „obwohl“ vs. „trotzdem“',
        wrong: 'Der Brief ist geschickt geworden, trotzdem ich müde bin.',
        right: 'Der Brief ist geschickt worden, obwohl ich müde bin.',
        explanationEn: 'Perfekt Passive uses "worden" (no ge-), and verb-final contrast uses "obwohl" (not "trotzdem").',
        explanationDe: 'Im Perfekt Passiv steht „worden“ (ohne ge-); bei Verbendstellung steht „obwohl“ statt „trotzdem“.',
      },
    ],
    quiz: [
      {
        id: 'b1-08-q1',
        promptEn: 'Choose the right Genitive relative pronoun (masculine singular owner):',
        promptDe: 'Ergänzen Sie das Relativpronomen im Genitiv:',
        sentence: 'Das ist der Autor, ___ neues Buch sehr erfolgreich ist.',
        options: ['der', 'den', 'dem', 'dessen'],
        correctIndex: 3,
        explanationEn: 'Masculine singular possessor "der Autor" takes Genitive relative pronoun "dessen".',
        explanationDe: 'Bei maskulinem Bezugswort lautet das Relativpronomen im Genitiv „dessen“.',
      },
      {
        id: 'b1-08-q2',
        promptEn: 'Complete the Perfekt Passive sentence:',
        promptDe: 'Vervollständigen Sie den Satz im Perfekt Passiv:',
        sentence: 'Die neue Brücke ist schon letzten Monat eröffnet ___.',
        options: ['werden', 'wird', 'geworden', 'worden'],
        correctIndex: 3,
        explanationEn: 'Perfekt Passive ALWAYS drops ge-: ist eröffnet worden.',
        explanationDe: 'Im Perfekt Passiv entfällt „ge-“ immer: ist eröffnet worden.',
      },
      {
        id: 'b1-08-q3',
        promptEn: 'Pick the correct N-declension form:',
        promptDe: 'Wählen Sie die korrekte Form der N-Deklination:',
        sentence: 'Ich danke ___ neuen Kollegen für seine Hilfe.',
        options: ['der', 'den', 'dem', 'des'],
        correctIndex: 2,
        explanationEn: '"danken" takes Dative → "dem neuen Kollegen".',
        explanationDe: '„danken“ verlangt den Dativ → „dem neuen Kollegen“.',
      },
      {
        id: 'b1-08-q4',
        promptEn: 'Complete the proportional comparison:',
        promptDe: 'Ergänzen Sie den proportionalen Vergleich:',
        sentence: 'Je öfter du Deutsch sprichst, ___ sicherer wirst du.',
        options: ['als', 'wie', 'desto', 'sodass'],
        correctIndex: 2,
        explanationEn: 'The pair is always "je …, desto/umso …".',
        explanationDe: 'Die feste Paarform lautet „je …, desto/umso …“.',
      },
      {
        id: 'b1-08-q5',
        promptEn: 'Choose the right unreal past Konjunktiv II sentence:',
        promptDe: 'Welcher Satz im Konjunktiv II der Vergangenheit ist korrekt?',
        sentence: 'Wenn ich mehr Zeit gehabt ___, ___ ich dir geholfen.',
        options: ['habe / würde', 'hätte / hätte', 'hätte / wäre', 'hatte / hatte'],
        correctIndex: 1,
        explanationEn: 'Both "Zeit haben" and "helfen" use haben → "gehabt hätte, hätte ich dir geholfen".',
        explanationDe: 'Beide Verben bilden die Vergangenheit mit haben → „gehabt hätte, hätte ich dir geholfen“.',
      },
    ],
  },
];
