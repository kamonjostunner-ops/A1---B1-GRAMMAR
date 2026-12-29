import { GrammarTopic } from '../../types/grammar';
import { TopicSyllabusEnrichment } from './syllabusTypes';

export const A2_SYLLABUS_ENRICHMENT: Record<string, TopicSyllabusEnrichment> = {
  'a2-01': {
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #33, #34, #46, #47',
    prerequisitesEn: 'Nominative, Accusative, and basic Dative from A1.',
    prerequisitesDe: 'Nominativ, Akkusativ und Dativ-Grundlagen aus A1.',
    learningObjectivesEn: [
      'Consolidate Nominative, Accusative, and Dative articles, pronouns, and two-object word order.',
      'Master all 9 two-way prepositions (an, auf, hinter, in, neben, über, unter, vor, zwischen) with location vs. direction verbs (stehen/stellen, liegen/legen, sitzen/setzen, hängen).',
      'Recognise Genitive possession (des/der/des/der + -(e)s), proper-name -s, and distinguish formal Genitive from everyday "von + Dative".',
    ],
    learningObjectivesDe: [
      'Nominativ, Akkusativ und Dativ bei Artikeln, Pronomen und zwei Objekten festigen.',
      'Alle 9 Wechselpräpositionen inklusive Positions- und Richtungsverben (stehen/stellen, liegen/legen, sitzen/setzen, hängen) beherrschen.',
      'Den Genitiv (des/der/des/der + -(e)s) erkennen und von alltagssprachlichem „von + Dativ“ unterscheiden.',
    ],
    comparisonEn: 'In English, "put" and "be" share prepositions ("in/on/under"). German forces a strict choice: static location (Wo? + Dative) vs. directional movement (Wohin? + Accusative)—and even pairs different verbs (liegen = lie vs. legen = lay).',
    comparisonDe: 'Das Deutsche trennt konsequent zwischen Position (Wo? + Dativ) und Richtung (Wohin? + Akkusativ) — oft sogar mit zwei verschiedenen Verben (stehen/stellen, liegen/legen, sitzen/setzen).',
    practicalApplicationEn: [
      'Describing rooms, apartments, and giving precise instructions where to place furniture.',
      'Understanding written notices, contracts, and news headlines using Genitive (wegen des Wetters, das Auto meines Vaters).',
    ],
    practicalApplicationDe: [
      'Wohnungen, Zimmer und Möbelpositionen exakt beschreiben.',
      'Hinweise, Verträge und Nachrichten mit Genitiv sicher verstehen.',
    ],
    revisionChecklistEn: [
      'I always ask Wo? (Dative) vs. Wohin? (Accusative) for the 9 Wechselpräpositionen.',
      'I pair stehen/stellen, liegen/legen, sitzen/setzen, and hanging correctly with Perfekt auxiliaries.',
      'I remember -(e)s on masculine and neuter nouns in Genitive singular.',
    ],
    revisionChecklistDe: [
      'Bei Wechselpräpositionen frage ich immer Wo? (Dativ) oder Wohin? (Akkusativ).',
      'Ich unterscheide stehen/stellen, liegen/legen, sitzen/setzen und hängen inklusive Perfekt.',
      'Im Genitiv Singular maskulin/neutral setze ich -(e)s ans Nomen.',
    ],
    subtopicAdditions: [
      {
        number: '1.4',
        titleEn: 'Position vs. Placement Verb Pairs (stehen/stellen, liegen/legen, sitzen/setzen)',
        titleDe: 'Positions- und Richtungsverben (stehen/stellen, liegen/legen, sitzen/setzen)',
        syllabusTags: ['#18 Two-Way Verbs', '#33 Case Consolidation'],
        explanationEn: 'These four pairs are tested in almost every A2 exam. Position verbs (no movement, Wo? + Dative) are strong/irregular in Präteritum and Perfekt. Placement verbs (causing movement, Wohin? + Accusative) are regular/weak! (Note: in southern Germany/Austria/Switzerland, static stehen/liegen/sitzen take "sein" in Perfekt.)',
        explanationDe: 'Diese vier Verbpaare sind Klassiker in A2-Prüfungen. Positionsverben (Wo? + Dativ) sind stark/unregelmäßig, Richtungsverben (Wohin? + Akkusativ) sind schwach/regelmäßig!',
        tables: [
          {
            titleEn: 'Position (Wo? + Dat.) vs. Placement (Wohin? + Akk.)',
            titleDe: 'Position (Wo? + Dat.) vs. Richtung (Wohin? + Akk.)',
            headers: ['Static Verb (Dat.)', 'Perfekt', 'Action Verb (Akk.)', 'Perfekt'],
            rows: [
              ['stehen (stand)', 'hat/ist gestanden', 'stellen (put upright)', 'hat gestellt'],
              ['liegen (lie flat)', 'hat/ist gelegen', 'legen (lay flat)', 'hat gelegt'],
              ['sitzen (sit)', 'hat/ist gesessen', 'setzen (seat)', 'hat gesetzt'],
              ['hängen (be hanging)', 'hat gehangen', 'hängen (hang up)', 'hat gehängt'],
              ['stecken (be inside)', 'hat gesteckt', 'stecken (stick/insert)', 'hat gesteckt'],
            ],
          },
        ],
        examples: [
          { de: 'Ich stelle die Flasche auf den Tisch. Jetzt steht sie auf dem Tisch.', en: 'I put the bottle onto the table. Now it is standing on the table.' },
          { de: 'Er hat das Bild an die Wand gehängt; nun hängt es dort.', en: 'He hung the picture on the wall; now it is hanging there.' },
        ],
      },
    ],
  },
  'a2-02': {
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #37, #38, #41, #48, #49, #53',
    prerequisitesEn: 'Accusative/Dative pronouns and basic verb conjugation.',
    prerequisitesDe: 'Akkusativ-/Dativpronomen und Verbkonjugation.',
    learningObjectivesEn: [
      'Use reflexive verbs in Accusative and Dative, including fixed prepositions (sich interessieren für, sich freuen auf/über).',
      'Memorise high-frequency verb + preposition + case pairs and distinguish personal (mit wem?) from non-personal (womit?) questions.',
      'Build da(r)- and wo(r)- pronominal adverbs and choose accurately between "um … zu + Infinitiv" and "damit" for purpose clauses.',
    ],
    learningObjectivesDe: [
      'Reflexive Verben im Akkusativ und Dativ inklusive fester Präpositionen sicher anwenden.',
      'Häufige Verb-Präposition-Verbindungen mit Kasus beherrschen (mit wem? vs. womit?).',
      'Pronominaladverbien (da(r)- / wo(r)-) bilden und sicher zwischen „um … zu“ und „damit“ unterscheiden.',
    ],
    comparisonEn: 'In English you say "I\'m looking forward TO it" and "Who are you waiting FOR?" using the same pattern. German splits this into two strict rules: THINGS use da(r)-/wo(r)- compounds (darauf / worauf), while PEOPLE always use preposition + pronoun (auf ihn / auf wen).',
    comparisonDe: 'Im Deutschen unterscheidet man strikt: SACHEN/Konzepte stehen mit da(r)-/wo(r)- (darauf / worauf), PERSONEN immer mit Präposition + Pronomen (auf ihn / auf wen).',
    practicalApplicationEn: [
      'Writing natural emails stating goals and reasons (Ich lerne Deutsch, um in Berlin zu arbeiten / damit meine Familie stolz ist.).',
      'Asking clear follow-up questions in conversation (Wofür interessierst du dich? — Ich interessiere mich für Musik.).',
    ],
    practicalApplicationDe: [
      'In E-Mails Ziele und Absichten ausdrücken (Ich lerne Deutsch, um … zu … / damit …).',
      'Im Gespräch gezielt nachfragen (Wofür interessierst du dich?).',
    ],
    revisionChecklistEn: [
      'I add -r- before a vowel in da(r)- and wo(r)- compounds (darüber, daran, worauf, worum).',
      'I never use da-/wo- compounds for people.',
      'I use "um … zu" only when both clauses have the exact same subject; otherwise "damit".',
    ],
    revisionChecklistDe: [
      'Vor einem Vokal füge ich ein „-r-“ ein (darüber, daran, worauf, worum).',
      'Für Personen verwende ich niemals da-/wo-Komposita.',
      '„um … zu“ nutze ich nur bei gleichem Subjekt; bei verschiedenen Subjekten „damit“.',
    ],
    subtopicAdditions: [
      {
        number: '2.6',
        titleEn: 'Pronominal Adverbs: da(r)- & wo(r)- Compounds',
        titleDe: 'Pronominaladverbien: da(r)- & wo(r)-Verbindungen',
        syllabusTags: ['#48 Verbs w/ Prepositions', '#49 da-/wo-Compounds'],
        explanationEn: 'When a verb takes a fixed preposition and refers to a THING, idea, or whole clause, replace the noun with "da(r) + preposition" (statements) or "wo(r) + preposition" (questions). Insert an "-r-" whenever the preposition begins with a vowel (an, auf, aus, in, über, um, unter). For PEOPLE, always use preposition + wen/wem (questions) or preposition + personal pronoun (statements).',
        explanationDe: 'Bezieht sich eine Präposition auf eine SACHE, Idee oder einen ganzen Satz, ersetzt man sie durch „da(r) + Präposition“ (Aussage) oder „wo(r) + Präposition“ (Frage). Beginnt die Präposition mit einem Vokal, fügt man „-r-“ ein. Bei PERSONEN steht immer Präposition + wen/wem bzw. Personalpronomen.',
        tables: [
          {
            titleEn: 'Things vs. People with Fixed Prepositions (Syllabus #49)',
            titleDe: 'Sachen vs. Personen bei festen Präpositionen (#49)',
            headers: ['Verb + Prep.', 'Thing Question', 'Thing Answer', 'Person Question / Answer'],
            rows: [
              ['warten auf (+ Akk.)', 'Worauf wartest du?', 'Auf den Bus / darauf.', 'Auf wen wartest du? — Auf ihn.'],
              ['sprechen über (+ Akk.)', 'Worüber sprecht ihr?', 'Über den Film / darüber.', 'Über wen sprecht ihr? — Über sie.'],
              ['träumen von (+ Dat.)', 'Wovon träumst du?', 'Vom Urlaub / davon.', 'Von wem träumst du? — Von dir.'],
              ['sich freuen auf/über', 'Worauf freust du dich?', 'Auf die Reise / darauf.', 'Auf wen freust du dich? — Auf euch.'],
              ['denken an (+ Akk.)', 'Woran denkst du?', 'An die Prüfung / daran.', 'An wen denkst du? — An meinen Bruder.'],
              ['helfen bei / arbeiten an', 'Wobei hilft er dir?', 'Bei der Arbeit / dabei.', 'Bei wem wohnst du? — Bei ihr.'],
            ],
          },
        ],
        examples: [
          { de: 'Er freut sich darauf, dass du ihn besuchst.', en: 'He is looking forward to you visiting him.', noteEn: 'da(r)-compounds often anticipate a following "dass" or infinitive clause!', noteDe: 'da(r)-Wörter verweisen oft auf einen folgenden dass- oder Infinitivsatz.' },
          { de: 'Womit fährst du zur Arbeit? — Mit dem Fahrrad.', en: 'What do you travel to work with? — By bicycle.' },
        ],
      },
      {
        number: '2.7',
        titleEn: 'Purpose Clauses: um … zu vs. damit',
        titleDe: 'Finalsätze: um … zu vs. damit',
        syllabusTags: ['#41 Infinitive Clauses', '#53 Purpose Clauses'],
        explanationEn: 'Both "um … zu + infinitive" and "damit + finite verb" express purpose ("in order to" / "so that"). The rule is crystal clear: use "um … zu" when BOTH clauses share the same subject (no subject is repeated inside the infinitive clause). Use "damit" when the two clauses have DIFFERENT subjects—with the conjugated verb at the end.',
        explanationDe: 'Beide Konstruktionen drücken ein Ziel oder eine Absicht aus. Haben Haupt- und Nebensatz DASSELBE Subjekt, nutzt man „um … zu + Infinitiv“. Bei VERSCHIEDENEN Subjekten verwendet man „damit“ (Verb am Ende).',
        tables: [
          {
            titleEn: 'Decision Guide: um … zu vs. damit (Syllabus #53)',
            titleDe: 'Entscheidungshilfe: um … zu vs. damit (#53)',
            headers: ['Subjects', 'Structure', 'Example'],
            rows: [
              ['Same subject (ich / ich)', 'um … (zu + Infinitiv)', 'Ich spare Geld, um ein Auto zu kaufen.'],
              ['Same subject + separable verb', 'um … [prefix]zu[stem]', 'Ich stehe früh auf, um pünktlich anzukommen.'],
              ['Different subjects (ich / du)', 'damit + … + conjugated verb', 'Ich erkläre es langsam, damit du alles verstehst.'],
              ['Modal verbs / clarity', 'Prefer damit (no double infinitive)', 'Ich lerne viel, damit ich die Prüfung bestehen kann.'],
            ],
          },
        ],
        examples: [
          { de: 'Ich mache einen Kurs, um besser Deutsch zu sprechen.', en: 'I am taking a course in order to speak German better.' },
          { de: 'Die Lehrerin spricht laut, damit alle Studenten sie hören.', en: 'The teacher speaks loudly so that all students can hear her.' },
        ],
      },
    ],
  },
  'a2-03': {
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #42, #44, #55',
    prerequisitesEn: 'Introductory Perfekt and modal verbs from A1.',
    prerequisitesDe: 'Grundlagen Perfekt und Modalverben aus A1.',
    learningObjectivesEn: [
      'Form Partizip II reliably for separable (eingekauft), inseparable (bezahlt), and -ieren verbs (studiert).',
      'Conjugate Präteritum of regular, irregular, mixed verbs, sein, haben, werden, and modal verbs—and know when to choose Präteritum vs. Perfekt.',
      'Use Futur I (werden + infinitive) for plans, predictions, promises, and assumptions about the present or future.',
    ],
    learningObjectivesDe: [
      'Partizip II für trennbare (eingekauft), untrennbare (bezahlt) und -ieren-Verben (studiert) sicher bilden.',
      'Präteritum für regelmäßige, unregelmäßige, gemischte Verben sowie sein, haben, werden und Modalverben beherrschen.',
      'Futur I (werden + Infinitiv) für Pläne, Vorhersagen, Versprechen und Vermutungen einsetzen.',
    ],
    comparisonEn: 'In German, Present Tense + a future time word ("Morgen fahre ich nach Rom.") is the most natural way to state fixed plans. Futur I adds emphasis, prediction, promise, or assumption ("Er wird wohl im Stau stehen." = He\'s probably stuck in traffic.).',
    comparisonDe: 'Für feste Pläne reicht im Deutschen meist Präsens + Zeitangabe („Morgen fahre ich nach Rom.“). Futur I betont Vorhersage, Versprechen oder Vermutung.',
    practicalApplicationEn: [
      'Narrating biographies, short stories, and past reports in Präteritum.',
      'Sharing holiday plans, New Year resolutions, and weather forecasts in Präsens or Futur I.',
    ],
    practicalApplicationDe: [
      'Biografien, Kurzgeschichten und Berichte im Präteritum erzählen.',
      'Urlaubspläne, Vorsätze und Wettervorhersagen im Präsens oder Futur I formulieren.',
    ],
    revisionChecklistEn: [
      'I never add ge- to inseparable prefixes or -ieren verbs in Partizip II.',
      'I place -ge- between prefix and stem in separable verbs (aufgestanden, eingekauft).',
      'I know the 1st and 3rd person singular in Präteritum are always identical (ich/er ging, machte, musste).',
    ],
    revisionChecklistDe: [
      'Ich setze kein „ge-“ bei untrennbaren Präfixen und -ieren-Verben.',
      'Bei trennbaren Verben steht „-ge-“ zwischen Präfix und Stamm (aufgestanden).',
      'Im Präteritum sind 1. und 3. Person Singular immer identisch (ich/er ging, machte).',
    ],
    subtopicAdditions: [
      {
        number: '3.4',
        titleEn: 'Präteritum vs. Perfekt & Nuances of Futur I',
        titleDe: 'Präteritum vs. Perfekt & Verwendungen des Futur I',
        syllabusTags: ['#44 Präteritum Expanded', '#55 Futur I Expanded'],
        explanationEn: 'Remember the golden stylistic split: Perfekt dominates spoken conversation, emails to friends, and informal reports. Präteritum dominates novels, newspapers, biographies, and formal written accounts (plus spoken sein, haben, werden, and modal verbs). Meanwhile, Futur I covers four nuances: prediction, intention/promise, warning, and present-time assumption.',
        explanationDe: 'Merke: Im Gespräch und in persönlichen Nachrichten steht fast immer Perfekt; in Geschichten, Zeitungen und Biografien Präteritum (bei sein, haben, werden und Modalverben auch gesprochen). Das Futur I drückt Vorhersagen, Absichten, Versprechen oder Vermutungen aus.',
        tables: [
          {
            titleEn: 'Four Uses of Futur I (werden + Infinitive)',
            titleDe: 'Vier Verwendungen von Futur I',
            headers: ['Function', 'German Example', 'English Nuance'],
            rows: [
              ['Prediction / forecast', 'Morgen wird es im Norden regnen.', 'It will rain in the north tomorrow.'],
              ['Promise / resolution', 'Ich werde dir bestimmt schreiben!', 'I promise I will write to you!'],
              ['Intention / plan', 'Nächstes Jahr werden wir umziehen.', 'Next year we plan to move.'],
              ['Assumption (present!)', 'Paul wird schon zu Hause sein.', 'Paul is probably already home.'],
            ],
          },
        ],
        examples: [
          { de: 'Die Firma wurde 1998 gegründet und zog 2015 nach München.', en: 'The company was founded in 1998 and moved to Munich in 2015.', noteEn: 'Formal biography/report → Präteritum.', noteDe: 'Schriftlicher Bericht → Präteritum.' },
          { de: 'Wo ist Anna? — Sie wird noch im Büro sitzen.', en: 'Where is Anna? — She is probably still sitting at the office.', noteEn: 'Assumption about the present using Futur I.', noteDe: 'Vermutung über die Gegenwart mit Futur I.' },
        ],
      },
    ],
  },
  'a2-04': {
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #30, #36, #39, #40, #43, #50, #51, #52, #57, #58, #86',
    prerequisitesEn: 'V2 word order and ADUSO coordinating conjunctions (A1 Topic 5).',
    prerequisitesDe: 'V2-Wortstellung und ADUSO-Konjunktionen (A1 Thema 5).',
    learningObjectivesEn: [
      'Form subordinate clauses with weil, dass, wenn, ob, obwohl, als, bevor, nachdem, während, seitdem, bis, and sobald—always with a comma and finite verb at the end.',
      'Apply the Verb, Verb rule when a subordinate clause comes in Position 1.',
      'Distinguish als (single past event) vs. wenn (present/future/repeated past) vs. wann (questions) and ob (if/whether).',
      'Organise longer Mittelfeld clauses using TeKaMoLo and adverbial connectors (deshalb, deswegen, trotzdem, außerdem, sonst).',
    ],
    learningObjectivesDe: [
      'Nebensätze mit weil, dass, wenn, ob, obwohl, als, bevor, nachdem, während, seitdem, bis und sobald sicher bilden (Komma + Verb am Ende).',
      'Die Verb-Komma-Verb-Regel bei vorangestelltem Nebensatz anwenden.',
      'als (einmalig Vergangenheit), wenn (Gegenwart/Zukunft/wiederholt), wann (Frage) und ob (indirekte Ja/Nein-Frage) unterscheiden.',
      'Das Mittelfeld nach TeKaMoLo ordnen und Konjunktionaladverbien (deshalb, deswegen, trotzdem, außerdem, sonst) korrekt einsetzen.',
    ],
    comparisonEn: 'English uses the single word "when" for questions, single past events, AND repeated conditions. German splits it into three strictly separate words: wann? (question), als (one-time past event), and wenn (present, future, or repeated past "whenever").',
    comparisonDe: 'Englisches „when“ teilt sich im Deutschen in drei Wörter: wann? (Frage), als (einmalig in der Vergangenheit) und wenn (Gegenwart, Zukunft oder wiederholt).',
    practicalApplicationEn: [
      'Explaining reasons, conditions, and time sequences in storytelling and A2 writing tasks.',
      'Giving opinions with "Ich glaube/denke/finde, dass …" and asking indirect questions with "ob".',
    ],
    practicalApplicationDe: [
      'Gründe, Bedingungen und zeitliche Abläufe in Erzählungen und A2-Schreibaufgaben ausdrücken.',
      'Meinungen mit „Ich glaube/finde, dass …“ und indirekte Fragen mit „ob“ formulieren.',
    ],
    revisionChecklistEn: [
      'I always put a comma before subordinating conjunctions and send the conjugated verb to the end.',
      'I put a separable verb back together at the end of a subordinate clause (…, weil er früh aufsteht.).',
      'I distinguish als, wenn, wann, and ob without hesitation.',
    ],
    revisionChecklistDe: [
      'Ich setze immer ein Komma vor Nebensatz-Konjunktionen und stelle das konjugierte Verb ans Ende.',
      'Trennbare Verben stehen im Nebensatz zusammen am Ende (…, weil er früh aufsteht.).',
      'Ich unterscheide als, wenn, wann und ob sicher.',
    ],
    subtopicAdditions: [
      {
        number: '4.4',
        titleEn: 'Temporal Clauses (als, wenn, wann, bevor, nachdem, während, seitdem, bis, sobald)',
        titleDe: 'Temporalsätze (als, wenn, wann, bevor, nachdem, während, seitdem, bis, sobald)',
        syllabusTags: ['#40 Conditional Clauses', '#50–#52 Temporal & Conditional'],
        explanationEn: 'Temporal conjunctions connect two events in time. Pay special attention to "als" (single completed event or phase in the past) vs. "wenn" (repeated past events, or any present/future condition/time). With "nachdem", the action in the nachdem-clause happened BEFORE the main clause.',
        explanationDe: 'Temporale Konjunktionen ordnen zwei Ereignisse zeitlich zueinander. Besonders wichtig: „als“ steht für ein einmaliges Ereignis/Phase in der Vergangenheit, „wenn“ für wiederholte Ereignisse sowie Gegenwart und Zukunft.',
        tables: [
          {
            titleEn: 'Complete A2 Temporal Conjunction Reference',
            titleDe: 'A2-Referenz für temporale Konjunktionen',
            headers: ['Conjunction', 'Meaning / Use', 'Example'],
            rows: [
              ['als', 'Single past event / period', 'Als ich 10 war, wohnte ich in Wien.'],
              ['wenn', 'Repeated ("whenever") / present & future', 'Immer wenn es regnet, nehme ich den Bus.'],
              ['wann?', 'Direct or indirect question only', 'Weißt du, wann der Kurs beginnt?'],
              ['bevor', 'Before (main happens earlier)', 'Bevor ich gehe, schließe ich das Fenster.'],
              ['nachdem', 'After (nachdem-clause happens earlier)', 'Nachdem ich gegessen hatte, ging ich los.'],
              ['während', 'While (simultaneous actions)', 'Während er kocht, liest sie Zeitung.'],
              ['seitdem', 'Since (continuing action)', 'Seitdem ich hier arbeite, bin ich froh.'],
              ['bis / sobald', 'Until / as soon as', 'Warte hier, bis ich dich anrufe!'],
            ],
          },
        ],
        examples: [
          { de: 'Als wir gestern ankamen, hat es stark geschneit.', en: 'When we arrived yesterday, it was snowing heavily.' },
          { de: 'Ruf mich an, sobald du am Bahnhof angekommen bist.', en: 'Call me as soon as you have arrived at the station.' },
        ],
      },
      {
        number: '4.5',
        titleEn: 'Adverbial Connectors & Flexible TeKaMoLo Word Order',
        titleDe: 'Konjunktionaladverbien & flexible TeKaMoLo-Wortstellung',
        syllabusTags: ['#36 Adverbs', '#43 & #58 Word Order', '#57 Connectors', '#86 TeKaMoLo'],
        explanationEn: 'Unlike subordinating conjunctions, adverbial connectors (deshalb, deswegen, trotzdem, außerdem, sonst, dann, danach) link ideas in Position 1—forcing the verb into Position 2! Inside the Mittelfeld, TeKaMoLo (Time → Cause → Manner → Place) is your reliable baseline, though pronouns always precede nouns and emphasis can shift elements closer to the end.',
        explanationDe: 'Konjunktionaladverbien (deshalb, deswegen, trotzdem, außerdem, sonst, dann, danach) stehen auf Position 1 und ziehen das Verb direkt auf Position 2. Im Mittelfeld gilt TeKaMoLo als praktische Faustregel; Pronomen stehen dabei vor Nomen.',
        tables: [
          {
            titleEn: 'High-Frequency A2 Adverbial Connectors (Position 1!)',
            titleDe: 'Wichtige A2-Konjunktionaladverbien (Position 1!)',
            headers: ['Connector', 'Meaning / Logic', 'Example'],
            rows: [
              ['deshalb / deswegen', 'Therefore (result/consequence)', 'Er ist krank, deshalb bleibt er im Bett.'],
              ['trotzdem', 'Nevertheless (contrast)', 'Es ist kalt, trotzdem jogge ich im Park.'],
              ['außerdem', 'Besides / furthermore (addition)', 'Das Hotel ist günstig; außerdem liegt es zentral.'],
              ['sonst', 'Otherwise (alternative/warning)', 'Beeil dich, sonst verpassen wir den Zug!'],
              ['dann / danach', 'Then / afterwards (sequence)', 'Erst kochen wir, danach essen wir zusammen.'],
            ],
          },
        ],
        examples: [
          { de: 'Ich fahre morgen wegen der Arbeit mit dem Zug nach Hamburg.', en: 'Tomorrow I am travelling to Hamburg by train because of work.', noteEn: 'T (morgen) → K (wegen der Arbeit) → M (mit dem Zug) → L (nach Hamburg).', noteDe: 'T → K → M → L.' },
        ],
      },
    ],
  },
  'a2-05': {
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #29, #35, #45, #85',
    prerequisitesEn: 'Predicate adjectives (A1 Topic 8) and Nominative/Accusative/Dative cases.',
    prerequisitesDe: 'Prädikative Adjektive (A1 Thema 8) sowie Nominativ, Akkusativ und Dativ.',
    learningObjectivesEn: [
      'Form comparative (-er), superlative (am … -sten / der … -ste), and irregular comparisons (gut/besser/am besten, gern/lieber/am liebsten, viel/mehr/am meisten, hoch/höher, nah/näher).',
      'Compare accurately using "als" (unequal) vs. "so … wie" (equal).',
      'Apply weak (after der-words), mixed (after ein-words), and strong (zero article) adjective endings, plus quantity words (viel/viele, wenig/wenige, einige, mehrere, genug).',
    ],
    learningObjectivesDe: [
      'Komparativ (-er), Superlativ (am … -sten / der … -ste) und unregelmäßige Formen sicher bilden.',
      'Richtig mit „als“ (Ungleichheit) und „so … wie“ (Gleichheit) vergleichen.',
      'Schwache, gemischte und starke Adjektivendungen sowie Mengenwörter (viel/viele, wenig/wenige, einige, mehrere, genug) anwenden.',
    ],
    comparisonEn: 'In English, adjectives never change before a noun ("the big dog / a big dog"). In German, attributive adjectives (standing BEFORE a noun) always carry a case/gender/number ending, whereas predicate adjectives (after sein/werden/bleiben) stay bare.',
    comparisonDe: 'Im Deutschen erhalten Adjektive VOR einem Nomen immer eine Endung (der große Hund), während prädikative Adjektive nach sein/werden/bleiben endungslos bleiben.',
    practicalApplicationEn: [
      'Comparing apartments, hotels, phones, or prices in reviews and speaking tasks.',
      'Describing clothing, food, and people accurately using declined adjectives.',
    ],
    practicalApplicationDe: [
      'Wohnungen, Hotels, Produkte oder Preise in Vergleichen und Bewertungen beschreiben.',
      'Kleidung, Essen und Personen mit korrekten Adjektivendungen benennen.',
    ],
    revisionChecklistEn: [
      'I always use "als" after a comparative (-er) and "so … wie" for equality.',
      'I drop -e in comparatives like teuer → teurer, dunkel → dunkler.',
      'I know viel/wenig stay uninflected before uncountable singular nouns (viel Wasser) and take -e in plural (viele Leute).',
    ],
    revisionChecklistDe: [
      'Nach dem Komparativ verwende ich „als“, bei Gleichheit „so … wie“.',
      'Bei teuer/dunkel entfällt das -e im Komparativ: teurer, dunkler.',
      'viel/wenig bleiben im Singular ohne Endung (viel Wasser), im Plural erhalten sie -e (viele Leute).',
    ],
    subtopicAdditions: [
      {
        number: '5.3',
        titleEn: 'Quantity, Measurement & Countability (viel/viele, wenig/wenige, genug)',
        titleDe: 'Mengen, Maße & Zählbarkeit (viel/viele, wenig/wenige, genug)',
        syllabusTags: ['#85 Quantity & Countability'],
        explanationEn: 'Choose the right quantifier by checking whether the noun is countable plural or uncountable singular. Note that "genug", "etwas", "ein bisschen", and "zu viel" stay unchanged before singular mass nouns, while "einige", "mehrere", "viele", and "wenige" take plural adjective-style endings.',
        explanationDe: 'Unterscheiden Sie zwischen zählbarem Plural und unzählbarem Singular. „genug“, „etwas“, „ein bisschen“ und „zu viel“ bleiben im Singular unverändert; „einige“, „mehrere“, „viele“ und „wenige“ erhalten Pluralendungen.',
        tables: [
          {
            titleEn: 'Quantifiers & Agreement Rules (Syllabus #85)',
            titleDe: 'Mengenwörter und Kongruenz (#85)',
            headers: ['Quantifier', 'Uncountable Singular', 'Countable Plural'],
            rows: [
              ['viel / viele', 'Ich habe viel Zeit / Geld.', 'Hier wohnen viele Menschen.'],
              ['wenig / wenige', 'Wir haben wenig Milch.', 'Nur wenige Studenten kamen.'],
              ['einige / mehrere', '— (plural only)', 'einige Fragen · mehrere Tage'],
              ['genug / zu viel', 'genug Kaffee · zu viel Zucker', 'genug Äpfel · zu viele Termine'],
              ['Containers / Units', 'eine Tasse Tee · ein Glas Wasser', 'zwei Kilo Tomaten · drei Flaschen Saft'],
            ],
          },
        ],
        examples: [
          { de: 'Auf dem Markt habe ich zwei Kilo frische Äpfel und etwas Käse gekauft.', en: 'At the market I bought two kilos of fresh apples and some cheese.' },
          { de: 'In dieser Stadt gibt es viele interessante Museen.', en: 'There are many interesting museums in this city.' },
        ],
      },
    ],
  },
  'a2-06': {
    cefrSubLevel: 'A2.2',
    syllabusRef: 'Syllabus #54, #56',
    prerequisitesEn: 'Partizip II (Perfekt), Nominative/Accusative/Dative cases, and verb-final clauses.',
    prerequisitesDe: 'Partizip II, Kasus (Nom./Akk./Dat.) und Nebensatzstellung.',
    learningObjectivesEn: [
      'Transform active sentences into Vorgangspassiv (werden + Partizip II) in the present tense, naming agents with von + Dative and causes/means with durch + Accusative.',
      'Build introductory relative clauses (Nom., Akk., Dat.) with correct gender/number from the antecedent and case from the verb inside the relative clause.',
    ],
    learningObjectivesDe: [
      'Aktivsätze ins Vorgangspassiv im Präsens umwandeln (von + Dativ / durch + Akkusativ).',
      'Einfache Relativsätze im Nominativ, Akkusativ und Dativ mit korrektem Genus, Numerus und Kasus bilden.',
    ],
    comparisonEn: 'In English, you can omit the relative pronoun ("the book I read"). In German, you can NEVER omit the relative pronoun, and you must always enclose the relative clause in commas with the verb at the end.',
    comparisonDe: 'Im Deutschen darf das Relativpronomen niemals weggelassen werden; der Relativsatz steht immer in Kommas und mit dem Verb am Satzende.',
    practicalApplicationEn: [
      'Reading rules, recipes, product manuals, and signs in Passive voice (Hier wird Deutsch gesprochen. Das Paket wird geliefert.).',
      'Defining people, objects, and places clearly in speaking tests (Das ist ein Freund, der in Hamburg wohnt.).',
    ],
    practicalApplicationDe: [
      'Regeln, Rezepte, Anleitungen und Schilder im Passiv verstehen.',
      'Personen, Gegenstände und Orte in Sprechprüfungen präzise beschreiben.',
    ],
    revisionChecklistEn: [
      'I use "wird/werden + Partizip II" (not "ist") for ongoing passive processes.',
      'I use "von + Dative" for people/agents and "durch + Accusative" for means/causes.',
      'I pick relative pronoun gender/number from the antecedent noun, and its case from the verb inside the relative clause.',
    ],
    revisionChecklistDe: [
      'Für laufende Vorgänge verwende ich „wird/werden + Partizip II“.',
      '„von + Dativ“ nennt den Handelnden, „durch + Akkusativ“ das Mittel oder die Ursache.',
      'Genus/Numerus des Relativpronomens kommen vom Bezugswort, der Kasus aus dem Relativsatz.',
    ],
    subtopicAdditions: [
      {
        number: '6.2',
        titleEn: 'Relative Clauses — Introduction (Nom., Akk. & Dat.)',
        titleDe: 'Relativsätze — Einführung (Nom., Akk. & Dat.)',
        syllabusTags: ['#56 Relative Clauses Intro'],
        explanationEn: 'A relative clause describes a noun (the antecedent) immediately before it. Take the pronoun’s GENDER and NUMBER from that antecedent noun, and take its CASE from what the pronoun DOES inside the relative clause. Enclose the clause in commas and send the conjugated verb to the end.',
        explanationDe: 'Ein Relativsatz beschreibt das Bezugswort direkt davor. Genus und Numerus richten sich nach dem Bezugswort, der Kasus richtet sich nach dem Verb IM Relativsatz. Der Relativsatz steht in Kommas, das Verb am Ende.',
        tables: [
          {
            titleEn: 'Relative Pronouns (Nom. / Akk. / Dat.) — Watch Dative Plural "denen"!',
            titleDe: 'Relativpronomen (Nom. / Akk. / Dat.) — Achtung „denen“!',
            headers: ['Case', 'Masc.', 'Fem.', 'Neut.', 'Plural'],
            rows: [
              ['Nominative', 'der', 'die', 'das', 'die'],
              ['Accusative', 'den', 'die', 'das', 'die'],
              ['Dative', 'dem', 'der', 'dem', 'denen'],
            ],
          },
        ],
        examples: [
          { de: 'Das ist der Kollege, der mir jeden Morgen hilft.', en: 'That is the colleague who helps me every morning.', noteEn: 'der Kollege (masc.) + subject inside rel. clause (Nom.) → der.', noteDe: 'maskulin + Subjekt im Relativsatz → der.' },
          { de: 'Das ist die Stadt, in der ich seit drei Jahren lebe.', en: 'That is the city in which I have been living for three years.', noteEn: 'Preposition "in" (Wo? + Dat.) stands directly before the relative pronoun "der".', noteDe: 'Präposition „in“ (Wo? + Dat.) steht vor dem Relativpronomen.' },
          { de: 'Dort stehen die Kinder, denen ich ein Eis gekauft habe.', en: 'Over there are the children whom I bought an ice cream for.', highlight: 'denen' },
        ],
        trap: {
          titleEn: 'Using "den" instead of "denen" in Dative plural relative clauses',
          titleDe: '„den“ statt „denen“ im Dativ Plural',
          wrong: 'Die Freunde, mit den ich wohne, sind nett.',
          right: 'Die Freunde, mit denen ich wohne, sind nett.',
          explanationEn: 'Unlike the definite article "den", the Dative plural relative pronoun is always "denen"!',
          explanationDe: 'Das Relativpronomen im Dativ Plural lautet immer „denen“!',
        },
      },
    ],
  },
};

export const A2_NEW_TOPICS: GrammarTopic[] = [
  {
    id: 'a2-07',
    level: 'A2',
    topicNumber: 7,
    titleEn: 'A2 Examination Grammar Checklist',
    titleDe: 'A2-Prüfungsgrammatik: Checkliste & Überblick',
    summaryEn: 'Complete A2.1 & A2.2 exam-readiness checklist consolidating every structure tested in Goethe A2, telc A2, and ÖSD A2.',
    summaryDe: 'Komplette Checkliste für A2.1 & A2.2 mit allen prüfungsrelevanten Grammatikthemen für Goethe A2, telc A2 und ÖSD A2.',
    estimatedMinutes: 12,
    examFocus: true,
    cefrSubLevel: 'A2.1–A2.2',
    syllabusRef: 'Syllabus #92 (Exam Checklist)',
    prerequisitesEn: 'Topics A2.1 through A2.6 recommended.',
    prerequisitesDe: 'Themen A2.1 bis A2.6 empfohlen.',
    learningObjectivesEn: [
      'Review every A2.1 and A2.2 grammar area required for Goethe/telc/ÖSD A2.',
      'Master key transitions from A1 to A2: subordinate clauses, adjective endings, Präteritum, reflexive/prepositional verbs, purpose clauses, and intro passive/relatives.',
    ],
    learningObjectivesDe: [
      'Alle A2.1- und A2.2-Grammatikbereiche für Goethe/telc/ÖSD A2 überprüfen.',
      'Wichtige Übergänge sichern: Nebensätze, Adjektivendungen, Präteritum, reflexive/präpositionale Verben, Finalsätze, Passiv- und Relativsätze.',
    ],
    comparisonEn: 'A2 exams reward learners who connect ideas smoothly (weil, dass, wenn, obwohl, deshalb, trotzdem) and keep case endings consistent across prepositions, pronouns, and adjectives.',
    comparisonDe: 'A2-Prüfungen belohnen flüssige Satzverknüpfung (weil, dass, wenn, obwohl, deshalb, trotzdem) und sichere Kasusendungen.',
    practicalApplicationEn: [
      'Writing short connected letters/emails (40–60 words) describing past experiences, giving reasons, and making suggestions.',
      'Speaking Part 2–3: recounting personal events, comparing options, and negotiating plans.',
    ],
    practicalApplicationDe: [
      'Kurze zusammenhängende Briefe/E-Mails (40–60 Wörter) über Erfahrungen, Gründe und Vorschläge schreiben.',
      'Sprechen Teil 2–3: Erlebnisse schildern, Alternativen vergleichen, Pläne vereinbaren.',
    ],
    revisionChecklistEn: [
      'I handle Nom., Akk., Dat., all 9 Wechselpräpositionen, and basic Genitive recognition.',
      'I use Perfekt (incl. separable/inseparable/-ieren verbs) and Präteritum (sein, haben, modals, common strong verbs).',
      'I build subordinate clauses (weil, dass, wenn, ob, obwohl, als), purpose clauses (um…zu/damit), and basic relative clauses.',
    ],
    revisionChecklistDe: [
      'Ich beherrsche Nom., Akk., Dat., alle 9 Wechselpräpositionen und erkenne den Genitiv.',
      'Ich bilde Perfekt (inkl. Präfixverben) und Präteritum sicher.',
      'Ich schreibe Nebensätze (weil, dass, wenn, ob, obwohl, als), Finalsätze (um…zu/damit) und einfache Relativsätze.',
    ],
    subtopics: [
      {
        number: '7.1',
        titleEn: 'A2 Master Exam Readiness Matrix',
        titleDe: 'Gesamtmatrix der A2-Prüfungsgrammatik',
        syllabusTags: ['#92 A2 Exam Checklist'],
        explanationEn: 'Check off each A2 domain below. Make sure you can both recognise the pattern when reading/listening AND produce it reliably in your writing and speaking tasks.',
        explanationDe: 'Prüfen Sie jeden A2-Bereich auf Erkennen (Lesen/Hören) und aktive Anwendung (Schreiben/Sprechen).',
        tables: [
          {
            titleEn: 'A2 Examination Grammar Checklist (Syllabus #92)',
            titleDe: 'A2-Prüfungs-Checkliste (#92)',
            headers: ['Grammar Area', 'Core Rule / Example', 'Key Watch-Out'],
            rows: [
              ['Cases & Pronouns', 'Nom. / Akk. / Dat. + 2-object order', 'Dative plural noun -n!'],
              ['Two-Way Prepositions', 'Wo? + Dat. / Wohin? + Akk. (stehen/stellen)', 'Static verbs always take Dat.'],
              ['Reflexive & Prep. Verbs', 'sich freuen auf/über · warten auf · worauf/darauf', 'People never use da-/wo-'],
              ['Past Tenses', 'Perfekt (eingekauft/bezahlt) · Präteritum (war/musste)', 'No ge- on -ieren or be-/ver-'],
              ['Comparison & Adj. Endings', 'besser als · so gut wie · ein neuer Tisch', 'Watch Dat. plural -en endings'],
              ['Subordinate & Temporal', 'weil, dass, wenn, ob, obwohl, als, bevor, nachdem', 'Verb at end + comma!'],
              ['Infinitive & Purpose', 'versuchen zu … · um … zu vs. damit', 'Same subject → um … zu'],
              ['Future, Passive & Relatives', 'wird regnen · wird gebaut · der Mann, dem ich helfe', 'Dat. pl. rel. pronoun = denen'],
            ],
          },
        ],
        examples: [
          { de: 'Obwohl es gestern geregnet hat, haben wir einen schönen Ausflug gemacht.', en: 'Although it rained yesterday, we went on a nice trip.' },
          { de: 'Ich lerne jeden Tag, damit ich die A2-Prüfung mit gutem Ergebnis bestehe.', en: 'I study every day so that I pass the A2 exam with a good result.' },
        ],
      },
    ],
    examTraps: [
      {
        titleEn: 'Top A2 Trap: Forgetting verb-final after "obwohl" or confusing "als" with "wenn"',
        titleDe: 'Häufige A2-Falle: Wortstellung nach „obwohl“ & „als“ vs. „wenn“',
        wrong: 'Wenn ich ein Kind war, ich wohnte in Graz.',
        right: 'Als ich ein Kind war, wohnte ich in Graz.',
        explanationEn: 'Single past phase → "als", and the fronted subordinate clause triggers inversion in the main clause (wohnte ich).',
        explanationDe: 'Einmalige Phase in der Vergangenheit → „als“, danach Inversion im Hauptsatz („wohnte ich“).',
      },
    ],
    quiz: [
      {
        id: 'a2-07-q1',
        promptEn: 'Choose the right word for a single past event:',
        promptDe: 'Wählen Sie die richtige Konjunktion für ein einmaliges Ereignis:',
        sentence: '___ wir nach Berlin umzogen, war ich 12 Jahre alt.',
        options: ['Wenn', 'Als', 'Wann', 'Ob'],
        correctIndex: 1,
        explanationEn: 'A single past event requires "Als".',
        explanationDe: 'Für ein einmaliges Ereignis in der Vergangenheit steht „Als“.',
      },
      {
        id: 'a2-07-q2',
        promptEn: 'Choose the right question word for a thing (warten auf):',
        promptDe: 'Ergänzen Sie das passende Fragewort (Sache):',
        sentence: '___ wartest du? — Auf den neuen Bus.',
        options: ['Auf wen', 'Worauf', 'Darauf', 'Wovon'],
        correctIndex: 1,
        explanationEn: 'Waiting for a thing (der Bus) with "auf" uses "Worauf?".',
        explanationDe: 'Bei Sachen mit Präposition „auf“ lautet das Fragewort „Worauf?“.',
      },
      {
        id: 'a2-07-q3',
        promptEn: 'Pick the correct purpose connector for different subjects:',
        promptDe: 'Ergänzen Sie den richtigen Konnektor (verschiedene Subjekte):',
        sentence: 'Ich spreche langsam, ___ du alles gut verstehst.',
        options: ['um', 'damit', 'weil', 'obwohl'],
        correctIndex: 1,
        explanationEn: 'Different subjects (ich / du) expressing purpose require "damit".',
        explanationDe: 'Bei verschiedenen Subjekten steht für den Zweck immer „damit“.',
      },
      {
        id: 'a2-07-q4',
        promptEn: 'Choose the Dative plural relative pronoun:',
        promptDe: 'Ergänzen Sie das Relativpronomen im Dativ Plural:',
        sentence: 'Das sind die Nachbarn, ___ wir oft helfen.',
        options: ['die', 'den', 'denen', 'deren'],
        correctIndex: 2,
        explanationEn: 'Dative plural relative pronoun is always "denen".',
        explanationDe: 'Das Relativpronomen im Dativ Plural lautet immer „denen“.',
      },
      {
        id: 'a2-07-q5',
        promptEn: 'Choose the right placement verb (Wohin? + Accusative):',
        promptDe: 'Welches Verb passt zu „Wohin?“ (+ Akkusativ)?',
        sentence: 'Ich ___ das Glas auf den Tisch.',
        options: ['stehe', 'stelle', 'sitze', 'liege'],
        correctIndex: 1,
        explanationEn: '"stellen" (put upright) is the placement action verb taking Accusative (auf den Tisch).',
        explanationDe: '„stellen“ beschreibt die Bewegung mit Akkusativ (auf den Tisch).',
      },
    ],
  },
];
