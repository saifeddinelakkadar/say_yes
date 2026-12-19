import type { LangId } from '../schema'

export type TranslationKey =
  | 'app.name'
  | 'app.subtitle'
  | 'app.demo'
  | 'app.create'
  | 'app.privacy'
  | 'app.theme'
  | 'app.language'
  | 'app.fork'
  | 'nav.demo'
  | 'nav.create'
  | 'nav.home'
  | 'nav.mute'
  | 'nav.unmute'
  | 'gate.seal'
  | 'gate.unlock'
  | 'gate.passcode'
  | 'gate.hint'
  | 'gate.wrong'
  | 'gate.locked'
  | 'gate.audioUnlock'
  | 'timeline.title'
  | 'timeline.timer'
  | 'timeline.reasons'
  | 'timeline.flip'
  | 'timeline.shuffle'
  | 'timeline.next'
  | 'timeline.prev'
  | 'warmup.title'
  | 'warmup.scratch'
  | 'warmup.reveal'
  | 'warmup.quiz'
  | 'warmup.next'
  | 'captcha.title'
  | 'captcha.instruction'
  | 'captcha.selectAll'
  | 'captcha.continue'
  | 'captcha.cheeky'
  | 'captcha.unlocked'
  | 'captcha.tile0'
  | 'captcha.tile1'
  | 'captcha.tile2'
  | 'captcha.tile3'
  | 'captcha.tile4'
  | 'captcha.tile5'
  | 'captcha.tile6'
  | 'captcha.tile7'
  | 'captcha.tile8'
  | 'arena.title'
  | 'arena.yes'
  | 'arena.no'
  | 'arena.sure'
  | 'arena.notFound'
  | 'arena.correcting'
  | 'arena.okayYes'
  | 'finale.ring'
  | 'finale.letter'
  | 'finale.readLetter'
  | 'finale.hideLetter'
  | 'finale.datePicker'
  | 'finale.dinner'
  | 'finale.dessert'
  | 'finale.activity'
  | 'finale.certificate'
  | 'finale.download'
  | 'finale.shareWhatsApp'
  | 'finale.shareSms'
  | 'finale.copyAnswer'
  | 'finale.keepsake'
  | 'finale.accepted'
  | 'finale.replay'
  | 'finale.certificateTitle'
  | 'finale.certificate.body1'
  | 'finale.certificate.body2'
  | 'finale.certificate.body3'
  | 'finale.certificate.acceptedOn'
  | 'finale.certificate.celebrationPlans'
  | 'creator.title'
  | 'creator.step1'
  | 'creator.step2'
  | 'creator.step3'
  | 'creator.step4'
  | 'creator.step5'
  | 'creator.preview'
  | 'creator.edit'
  | 'creator.sender'
  | 'creator.partner'
  | 'creator.preset'
  | 'creator.question'
  | 'creator.subtitle'
  | 'creator.theme'
  | 'creator.lang'
  | 'creator.badge'
  | 'creator.acts'
  | 'creator.passcode'
  | 'creator.hint'
  | 'creator.startDate'
  | 'creator.intensity'
  | 'creator.mechanics'
  | 'creator.pleas'
  | 'creator.letter'
  | 'creator.certificateTitle'
  | 'creator.certificateNote'
  | 'creator.phone'
  | 'creator.phoneNote'
  | 'creator.exportLink'
  | 'creator.qrCard'
  | 'creator.downloadJson'
  | 'creator.importJson'
  | 'creator.resetDemo'
  | 'creator.privacyNotice'
  | 'error.title'
  | 'error.invalidJson'
  | 'error.invalidLink'
  | 'error.demo'
  | 'creator'
  | 'yes'
  | 'no'
  | 'continue'
  | 'back'
  | 'next'
  | 'close'
  | 'download'
  | 'share'
  | 'copy'
  | 'mute'
  | 'unmute'
  | 'language'
  | 'theme'
  | 'replay'
  | 'creator.preview.cover'
  | 'creator.preview.gate'
  | 'creator.preview.timeline'
  | 'creator.preview.warmup'
  | 'creator.preview.captcha'
  | 'creator.preview.arena'
  | 'creator.preview.finale'
  | 'creator.preview.only'
  | 'creator.preview.split'
  | 'creator.preview.gate'
  | 'creator.preview.timeline'
  | 'creator.preview.warmup'
  | 'creator.preview.captcha'
  | 'creator.preview.arena'
  | 'creator.preview.only'
  | 'creator.preview.split'
  | 'finale.box.title'
  | 'finale.box.opening'
  | 'finale.centerpiece.ring'
  | 'finale.centerpiece.locket'
  | 'photo.cafe'
  | 'photo.cups'
  | 'photo.paperplane'
  | 'photo.constellation'
  | 'photo.vinyl'
  | 'photo.botanical'
  | 'landing.edition'
  | 'landing.subtitle'
  | 'landing.demo'
  | 'landing.create'
  | 'landing.privacy'
  | 'landing.fork'
  | 'scene1.title'
  | 'scene1.subtitle'
  | 'scene1.start'
  | 'scene2.title'
  | 'scene2.subtitle'
  | 'scene2.continue'
  | 'scene2.back'
  | 'contact.caption'
  | 'contact.date'
  | 'contact.location'

export type Translations = Record<TranslationKey, string>

export const en: Translations = {
  'app.name': 'Say Yes Studio',
  'app.subtitle': 'A love story written in light. Design your moment, share it as one link — no servers, no signups.',
  'app.demo': 'View Live Demo',
  'app.create': 'Create Yours',
  'app.privacy': '100% client-side · No signups · No servers',
  'app.theme': 'Theme',
  'app.language': 'Language',
  'app.fork': 'Fork on GitHub',
  'nav.demo': 'Demo',
  'nav.create': 'Create',
  'nav.home': 'Home',
  'nav.mute': 'Mute',
  'nav.unmute': 'Unmute',
  'gate.seal': 'Break the wax seal',
  'gate.unlock': 'Unlock',
  'gate.passcode': 'Passcode',
  'gate.hint': 'Hint',
  'gate.wrong': 'Not quite. Try again.',
  'gate.locked': 'Sealed',
  'gate.audioUnlock': 'Tap to enable audio',
  'timeline.title': 'Our Story',
  'timeline.timer': 'Together since',
  'timeline.reasons': 'Reasons I choose you',
  'timeline.flip': 'Flip card',
  'timeline.shuffle': 'Shuffle',
  'timeline.next': 'Next',
  'timeline.prev': 'Previous',
  'warmup.title': 'Warm-Up',
  'warmup.scratch': 'Scratch to reveal',
  'warmup.reveal': 'Reveal all',
  'warmup.quiz': 'Couple Quiz',
  'warmup.next': 'Next question',
  'captcha.title': 'Heart CAPTCHA',
  'captcha.instruction': "Prove you're not a robot: select all the reasons I love you.",
  'captcha.selectAll': '(Hint: all of them.)',
  'captcha.continue': 'Continue',
  'captcha.cheeky': 'Not yet — hearts only.',
  'captcha.unlocked': 'Heart verified. Welcome in.',
  'captcha.tile0': 'Morning Coffee',
  'captcha.tile1': 'Late-Night Talks',
  'captcha.tile2': 'Your Laugh',
  'captcha.tile3': 'Shared Playlists',
  'captcha.tile4': 'Rainy Walks',
  'captcha.tile5': 'Inside Jokes',
  'captcha.tile6': 'Cozy Movies',
  'captcha.tile7': 'Warm Hugs',
  'captcha.tile8': 'Every Tomorrow',
  'arena.title': 'The Big Question',
  'arena.yes': 'YES',
  'arena.no': 'No',
  'arena.sure': 'Are you sure?',
  'arena.notFound': "Error 404: 'No' not found",
  'arena.correcting': "Correcting typo...",
  'arena.okayYes': 'Okay fine, YES',
  'finale.ring': 'The Ring',
  'finale.letter': 'A Letter for You',
  'finale.readLetter': 'Read full letter',
  'finale.hideLetter': 'Hide letter',
  'finale.datePicker': 'Celebration Plans',
  'finale.dinner': 'Dinner vibe',
  'finale.dessert': 'Dessert',
  'finale.activity': 'Activity',
  'finale.certificate': 'Official Yes Certificate',
  'finale.download': 'Download Certificate PNG',
  'finale.shareWhatsApp': 'Share via WhatsApp',
  'finale.shareSms': 'Share via SMS',
  'finale.copyAnswer': 'Copy My Answer',
  'finale.keepsake': 'Saved Keepsake',
  'finale.accepted': 'You said YES to',
  'finale.certificateTitle': 'Official Yes Certificate',
  'finale.certificate.body1': 'This certifies that',
  'finale.certificate.body2': 'has joyfully and officially said',
  'finale.certificate.body3': 'to',
  'finale.certificate.acceptedOn': 'Accepted on',
  'finale.certificate.celebrationPlans': 'Celebration plans:',
  'finale.replay': 'Replay the Journey',
  'creator.title': 'Creator Studio',
  'creator.step1': 'Basics',
  'creator.step2': 'Acts & Story',
  'creator.step3': 'Yes Engine',
  'creator.step4': 'Finale & Share',
  'creator.step5': 'Export Hub',
  'creator.preview': 'Preview',
  'creator.edit': 'Edit',
  'creator.sender': "Sender's name",
  'creator.partner': "Partner's name",
  'creator.preset': 'Relationship preset',
  'creator.question': 'The question',
  'creator.subtitle': 'Subtitle',
  'creator.theme': 'Theme',
  'creator.lang': 'Language',
  'creator.badge': 'Show "Made with Say Yes Studio" badge',
  'creator.acts': 'Enable acts',
  'creator.passcode': 'Wax-seal passcode (playful)',
  'creator.hint': 'Passcode hint',
  'creator.startDate': 'Relationship start date',
  'creator.intensity': 'Persuasion intensity',
  'creator.mechanics': 'Enable persuasion mechanics',
  'creator.pleas': 'Playful "No" plea phrases',
  'creator.letter': 'Love letter text',
  'creator.certificateTitle': 'Certificate title',
  'creator.certificateNote': 'Certificate note',
  'creator.phone': 'WhatsApp / SMS number',
  'creator.phoneNote': 'Stored in the share link. Optional.',
  'creator.exportLink': 'Shareable link',
  'creator.qrCard': 'Printable QR card',
  'creator.downloadJson': 'Download proposal.config.json',
  'creator.importJson': 'Import JSON / Load link',
  'creator.resetDemo': 'Reset to demo',
  'creator.privacyNotice': 'Links contain your proposal text directly in the URL hash. Nothing is stored on a server. The wax-seal passcode is playful, not cryptographic encryption.',
  'error.title': 'Oops — something did not load',
  'error.invalidJson': 'The proposal config could not be validated.',
  'error.invalidLink': 'The shared link could not be decoded.',
  'error.demo': 'Open Demo',
  'creator': 'Creator Studio',
  'yes': 'Yes',
  'no': 'No',
  'continue': 'Continue',
  'back': 'Back',
  'next': 'Next',
  'close': 'Close',
  'download': 'Download',
  'share': 'Share',
  'copy': 'Copy',
  'mute': 'Mute',
  'unmute': 'Unmute',
  'language': 'Language',
  'theme': 'Theme',
  'replay': 'Replay',
  'creator.preview.cover': 'Cover',
  'creator.preview.gate': 'Act 1: Gate',
  'creator.preview.timeline': 'Act 2: Timeline',
  'creator.preview.warmup': 'Act 3: Warm-up',
  'creator.preview.captcha': 'Act 4: CAPTCHA',
  'creator.preview.arena': 'Act 5: Arena',
  'creator.preview.finale': 'Act 6: Finale',
  'creator.preview.only': 'Preview only',
  'creator.preview.split': 'Split view',
  'photo.cafe': 'Corner Café — where our first hello spilled into laughter',
  'photo.cups': 'Two warm cups, one quiet afternoon',
  'photo.paperplane': 'A folded note that traveled across town',
  'photo.constellation': 'Stargazing on our favorite blanket',
  'photo.vinyl': 'The song we danced to until sunrise',
  'photo.botanical': 'Wildflowers picked on a long walk',
  'finale.box.title': 'Your Keepsake Box',
  'finale.box.opening': 'Unlocking your keepsake…',
  'finale.centerpiece.ring': 'A ring for you',
  'finale.centerpiece.locket': 'A locket for you',
  'landing.edition': 'EDITION 2026',
  'landing.subtitle': 'A love story written in light. Design your moment, share it as one link — no servers, no signups.',
  'landing.demo': '01 — VIEW LIVE DEMO →',
  'landing.create': '02 — BUILD YOURS →',
  'landing.privacy': 'NO SERVERS · NO SIGNUP · OPEN SOURCE MIT',
  'landing.fork': 'FORK ON GITHUB',
  'scene1.title': 'THE PREMIERE',
  'scene1.subtitle': 'A Proposal in Four Cuts',
  'scene1.start': 'START THE REEL →',
  'scene2.title': 'CONTACT SHEET',
  'scene2.subtitle': 'Selected Frames',
  'scene2.continue': 'CUT TO THE QUESTION →',
  'scene2.back': '← 01',
  'contact.caption': 'Caption',
  'contact.date': 'Date',
  'contact.location': 'Location',
}

export const fr: Translations = {
  'app.name': 'Say Yes Studio',
  'app.subtitle': 'Une histoire d\'amour écrite à la lumière. Concevez votre moment, partagez-le en un seul lien — sans serveurs, sans inscriptions.',
  'app.demo': 'Voir la démo en direct',
  'app.create': 'Créez le vôtre',
  'app.privacy': '100% côté client · Pas d\'inscription · Pas de serveur',
  'app.theme': 'Thème',
  'app.language': 'Langue',
  'app.fork': 'Forker sur GitHub',
  'nav.demo': 'Démo',
  'nav.create': 'Créer',
  'nav.home': 'Accueil',
  'nav.mute': 'Muet',
  'nav.unmute': 'Activer le son',
  'gate.seal': 'Briser le sceau de cire',
  'gate.unlock': 'Déverrouiller',
  'gate.passcode': 'Code d\'accès',
  'gate.hint': 'Indice',
  'gate.wrong': 'Pas tout à fait. Réessayez.',
  'gate.locked': 'Scellé',
  'gate.audioUnlock': 'Appuyez pour activer l\'audio',
  'timeline.title': 'Notre Histoire',
  'timeline.timer': 'Ensemble depuis',
  'timeline.reasons': 'Raisons pour lesquelles je te choisis',
  'timeline.flip': 'Retourner la carte',
  'timeline.shuffle': 'Mélanger',
  'timeline.next': 'Suivant',
  'timeline.prev': 'Précédent',
  'warmup.title': 'Échauffement',
  'warmup.scratch': 'Grattez pour révéler',
  'warmup.reveal': 'Tout révéler',
  'warmup.quiz': 'Quiz de couple',
  'warmup.next': 'Question suivante',
  'captcha.title': 'CAPTCHA Cœur',
  'captcha.instruction': "Prouvez que vous n'êtes pas un robot : sélectionnez toutes les raisons pour lesquelles je vous aime.",
  'captcha.selectAll': '(Indice : toutes.)',
  'captcha.continue': 'Continuer',
  'captcha.cheeky': 'Pas encore — que des cœurs.',
  'captcha.unlocked': 'Cœur vérifié. Bienvenue.',
  'captcha.tile0': 'Café du Matin',
  'captcha.tile1': 'Conversations Nocturnes',
  'captcha.tile2': 'Votre Rire',
  'captcha.tile3': 'Listes Partagées',
  'captcha.tile4': 'Promenades Sous la Pluie',
  'captcha.tile5': 'Blagues Privées',
  'captcha.tile6': 'Films Douillets',
  'captcha.tile7': 'Câlins Chaleureux',
  'captcha.tile8': 'Chaque Demain',
  'arena.title': 'La Grande Question',
  'arena.yes': 'OUI',
  'arena.no': 'Non',
  'arena.sure': 'Êtes-vous sûr ?',
  'arena.notFound': "Erreur 404 : 'Non' introuvable",
  'arena.correcting': "Correction de la faute...",
  'arena.okayYes': 'D’accord, OUI',
  'finale.ring': 'L\'Alliance',
  'finale.letter': 'Une Lettre pour Toi',
  'finale.readLetter': 'Lire la lettre complète',
  'finale.hideLetter': 'Masquer la lettre',
  'finale.datePicker': 'Plans de Célébration',
  'finale.dinner': 'Ambiance dîner',
  'finale.dessert': 'Dessert',
  'finale.activity': 'Activité',
  'finale.certificate': 'Certificat Officiel Oui',
  'finale.download': 'Télécharger le certificat PNG',
  'finale.shareWhatsApp': 'Partager via WhatsApp',
  'finale.shareSms': 'Partager par SMS',
  'finale.copyAnswer': 'Copier ma réponse',
  'finale.keepsake': 'Souvenir Sauvegardé',
  'finale.accepted': 'Vous avez dit OUI à',
  'finale.certificateTitle': 'Official Yes Certificate',
  'finale.certificate.body1': 'Cette certificat atteste que',
  'finale.certificate.body2': 'a joyeusement et officiellement dit',
  'finale.certificate.body3': 'à',
  'finale.certificate.acceptedOn': 'Accepté le',
  'finale.certificate.celebrationPlans': 'Plans de célébration:',
  'finale.replay': 'Rejouer le Parcours',
  'creator.title': 'Studio Créateur',
  'creator.step1': 'Bases',
  'creator.step2': 'Actes & Histoire',
  'creator.step3': 'Moteur Oui',
  'creator.step4': 'Finale & Partage',
  'creator.step5': 'Hub d\'Export',
  'creator.preview': 'Aperçu',
  'creator.edit': 'Éditer',
  'creator.sender': "Nom de l'expéditeur",
  'creator.partner': "Nom du partenaire",
  'creator.preset': 'Prédéfini relationnel',
  'creator.question': 'La question',
  'creator.subtitle': 'Sous-titre',
  'creator.theme': 'Thème',
  'creator.lang': 'Langue',
  'creator.badge': 'Afficher le badge "Fait avec Say Yes Studio"',
  'creator.acts': 'Activer les actes',
  'creator.passcode': 'Code sceau de cire (ludique)',
  'creator.hint': 'Indice du code',
  'creator.startDate': 'Date de début de relation',
  'creator.intensity': 'Intensité de persuasion',
  'creator.mechanics': 'Activer les mécanismes de persuasion',
  'creator.pleas': 'Phrases de supplice ludiques "Non"',
  'creator.letter': 'Texte de la lettre d\'amour',
  'creator.certificateTitle': 'Titre du certificat',
  'creator.certificateNote': 'Note du certificat',
  'creator.phone': 'Numéro WhatsApp / SMS',
  'creator.phoneNote': 'Stocké dans le lien de partage. Optionnel.',
  'creator.exportLink': 'Lien partageable',
  'creator.qrCard': 'Carte QR imprimable',
  'creator.downloadJson': 'Télécharger proposal.config.json',
  'creator.importJson': 'Importer JSON / Charger lien',
  'creator.resetDemo': 'Réinitialiser à la démo',
  'creator.privacyNotice': 'Les liens contiennent votre texte de demande directement dans le hachage d\'URL. Rien n\'est stocké sur un serveur. Le code du sceau de cire est ludique, pas un chiffrement cryptographique.',
  'error.title': 'Oups — quelque chose n\'a pas chargé',
  'error.invalidJson': 'La configuration de la proposition n\'a pas pu être validée.',
  'error.invalidLink': 'Le lien partagé n\'a pas pu être décodé.',
  'error.demo': 'Ouvrir la démo',
  'creator': 'Studio Créateur',
  'yes': 'Oui',
  'no': 'Non',
  'continue': 'Continuer',
  'back': 'Retour',
  'next': 'Suivant',
  'close': 'Fermer',
  'download': 'Télécharger',
  'share': 'Partager',
  'copy': 'Copier',
  'mute': 'Muet',
  'unmute': 'Activer le son',
  'language': 'Langue',
  'theme': 'Thème',
  'replay': 'Rejouer',
  'creator.preview.cover': 'Couverture',
  'creator.preview.gate': 'Acte 1: Sceau',
  'creator.preview.timeline': 'Acte 2: Chronologie',
  'creator.preview.warmup': 'Acte 3: Échauffement',
  'creator.preview.captcha': 'Acte 4: CAPTCHA',
  'creator.preview.arena': 'Acte 5: Arène',
  'creator.preview.finale': 'Acte 6: Finale',
  'creator.preview.only': 'Aperçu uniquement',
  'creator.preview.split': 'Vue scindée',
  'photo.cafe': 'Café du Coin — où notre premier bonjour a dégénéré en rires',
  'photo.cups': 'Deux tasses chaudes, un après-midi tranquille',
  'photo.paperplane': 'Un mot plié qui a traversé la ville',
  'photo.constellation': 'Observation des étoiles sur notre couverture préférée',
  'photo.vinyl': 'La chanson sur laquelle nous avons dansé jusqu\'à l\'aube',
  'photo.botanical': 'Des fleurs des champs cueillies lors d\'une longue promenade',
  'finale.box.title': 'Votre boîte à souvenirs',
  'finale.box.opening': 'Ouverture de votre boîte à souvenirs…',
  'finale.centerpiece.ring': 'Une bague pour vous',
  'finale.centerpiece.locket': 'Un médaillon pour vous',
  'landing.edition': 'ÉDITION 2026',
  'landing.subtitle': 'Une histoire d\'amour écrite à la lumière. Concevez votre moment, partagez-le en un seul lien — sans serveurs, sans inscriptions.',
  'landing.demo': '01 — VOIR LA DÉMO EN DIRECT →',
  'landing.create': '02 — CRÉEZ LA VÔTRE →',
  'landing.privacy': 'AUCUN SERVEUR · AUCUNE INSCRIPTION · OPEN SOURCE MIT',
  'landing.fork': 'FORK SUR GITHUB',
  'scene1.title': 'LA PREMIÈRE',
  'scene1.subtitle': 'Une Proposition en Quatre Coupes',
  'scene1.start': 'LANCER LE FILM →',
  'scene2.title': 'PLAN CONTACT',
  'scene2.subtitle': 'Cadres Sélectionnés',
  'scene2.continue': 'COUPER VERS LA QUESTION →',
  'scene2.back': '← 01',
  'contact.caption': 'Légende',
  'contact.date': 'Date',
  'contact.location': 'Lieu',
}

export const ar: Translations = {
  'app.name': 'استوديو قل نعم',
  'app.subtitle': 'قصة حب مكتوبة بالنور. صمِّم لحظة، وشاركها كرابط واحد — بدون خوادم، بدون تسجيل.',
  'app.demo': 'عرض تجريبي مباشر',
  'app.create': 'أنشئ عرضك الخاص',
  'app.privacy': 'من جانب العميل فقط · لا تسجيل · لا خوادم',
  'app.theme': 'السمة',
  'app.language': 'اللغة',
  'app.fork': 'نسخ على GitHub',
  'nav.demo': 'التجربة',
  'nav.create': 'إنشاء',
  'nav.home': 'الرئيسية',
  'nav.mute': 'كتم الصوت',
  'nav.unmute': 'تفعيل الصوت',
  'gate.seal': 'افتح شمع الختم',
  'gate.unlock': 'فتح القفل',
  'gate.passcode': 'كلمة مرور',
  'gate.hint': 'تلميح',
  'gate.wrong': 'غير صحيح. حاول مرة أخرى.',
  'gate.locked': 'مختوم',
  'gate.audioUnlock': 'اضغط لتفعيل الصوت',
  'timeline.title': 'قصتنا',
  'timeline.timer': 'معًا منذ',
  'timeline.reasons': 'أسباب اختياري لك',
  'timeline.flip': 'قلب البطاقة',
  'timeline.shuffle': 'خلط',
  'timeline.next': 'التالي',
  'timeline.prev': 'السابق',
  'warmup.title': 'إحماء',
  'warmup.scratch': 'احك للكشف',
  'warmup.reveal': 'كشف الكل',
  'warmup.quiz': 'اختبار الثنائي',
  'warmup.next': 'سؤال تالٍ',
  'captcha.title': 'كابتشا القلب',
  'captcha.instruction': 'اثبت أنك لست روبوت: اختر جميع أسباب حبي لك.',
  'captcha.selectAll': '(تلميح: جميعها.)',
  'captcha.continue': 'متابعة',
  'captcha.cheeky': 'ليس بعد — قلوب فقط.',
  'captcha.unlocked': 'تم التحقق من القلب. أهلاً بك.',
  'captcha.tile0': 'قهوة الصباح',
  'captcha.tile1': 'محادثات الليل المتأخر',
  'captcha.tile2': 'ضحكك',
  'captcha.tile3': 'قوائم التشغيل المشتركة',
  'captcha.tile4': 'نزهات المطر',
  'captcha.tile5': 'النكات الداخلية',
  'captcha.tile6': 'الأفلام المريحة',
  'captcha.tile7': 'الأحضان الدافئة',
  'captcha.tile8': 'كل غد',
  'arena.title': 'السؤال الكبير',
  'arena.yes': 'نعم',
  'arena.no': 'لا',
  'arena.sure': 'هل أنت متأكد؟',
  'arena.notFound': "خطأ 404: 'لا' غير موجود",
  'arena.correcting': 'جارٍ تصحيح الخطأ...',
  'arena.okayYes': 'حسنًا، نعم',
  'finale.ring': 'الخاتم',
  'finale.letter': 'رسالة لك',
  'finale.readLetter': 'اقرأ الرسالة كاملة',
  'finale.hideLetter': 'إخفاء الرسالة',
  'finale.datePicker': 'خطط الاحتفال',
  'finale.dinner': 'نوع العشاء',
  'finale.dessert': 'الحلوى',
  'finale.activity': 'النشاط',
  'finale.certificate': 'شهادة نعم الرسمية',
  'finale.download': 'تحميل الشهادة PNG',
  'finale.shareWhatsApp': 'مشاركة عبر واتساب',
  'finale.shareSms': 'مشاركة عبر رسالة نصية',
  'finale.copyAnswer': 'نسخ إجابتي',
  'finale.keepsake': 'الذكرى المحفوظة',
  'finale.accepted': 'لقد قلت نعم لـ',
  'finale.certificateTitle': 'شهادة نعم الرسمية',
  'finale.certificate.body1': 'هذا يثبت أن',
  'finale.certificate.body2': 'قد قال نعم بحرارة وبشكل رسمي',
  'finale.certificate.body3': 'إلى',
  'finale.certificate.acceptedOn': 'تم القبول في',
  'finale.certificate.celebrationPlans': 'خطط الاحتفال:',
  'finale.replay': 'إعادة الرحلة',
  'creator.title': 'استوديو المنشئ',
  'creator.step1': 'الأساسيات',
  'creator.step2': 'الفصول والقصة',
  'creator.step3': 'محرك نعم',
  'creator.step4': 'النهاية والمشاركة',
  'creator.step5': 'مجمع التصدير',
  'creator.preview': 'معاينة',
  'creator.preview.cover': 'الغلاف',
  'creator.preview.gate': 'الفصل 1: السدادة',
  'creator.preview.timeline': 'الفصل 2: المسار الزمني',
  'creator.preview.warmup': 'الفصل 3: الإحماء',
  'creator.preview.captcha': 'الفصل 4: اختبار القلب',
  'creator.preview.arena': 'الفصل 5: الساحة',
  'creator.preview.finale': 'الفصل 6: النهاية',
  'creator.preview.only': 'معاينة فقط',
  'creator.preview.split': 'عرض مقسم',
  'creator.edit': 'تعديل',
  'creator.sender': 'اسم المرسل',
  'creator.partner': 'اسم الشريك',
  'creator.preset': 'نمط العلاقة',
  'creator.question': 'السؤال',
  'creator.subtitle': 'العنوان الفرعي',
  'creator.theme': 'السمة',
  'creator.lang': 'اللغة',
  'creator.badge': 'إظهار شارة "صنع باستخدام استوديو قل نعم"',
  'creator.acts': 'تفعيل الفصول',
  'creator.passcode': 'رمز ختم الشمع (لعب)',
  'creator.hint': 'تلميح الرمز',
  'creator.startDate': 'تاريخ بداية العلاقة',
  'creator.intensity': 'شدة الإقناع',
  'creator.mechanics': 'تفعيل آليات الإقناع',
  'creator.pleas': 'عبارات طلب "لا" مرحة',
  'creator.letter': 'نص رسالة الحب',
  'creator.certificateTitle': 'عنوان الشهادة',
  'creator.certificateNote': 'ملاحظة الشهادة',
  'creator.phone': 'رقم واتساب / رسالة نصية',
  'creator.phoneNote': 'يُخزن في رابط المشاركة. اختياري.',
  'creator.exportLink': 'رابط قابل للمشاركة',
  'creator.qrCard': 'بطاقة رمز الاستجابة السريعة قابلة للطباعة',
  'creator.downloadJson': 'تحميل proposal.config.json',
  'creator.importJson': 'استيراد JSON / تحميل رابط',
  'creator.resetDemo': 'إعادة تعيين للتجربة التوضيحية',
  'creator.privacyNotice': 'الروابط تحتوي على نص العرض مباشرة في جزء عنوان URL. لا شيء مخزن على خادم. رمز ختم الشمع لعب، وليس تشفير تشفيري.',
  'error.title': 'عفوًا — حدث خطأ في التحميل',
  'error.invalidJson': 'تعذر التحقق من إعدادات العرض.',
  'error.invalidLink': 'تعذر فك تشفير الرابط المشترك.',
  'error.demo': 'افتح التجربة',
  'creator': 'استوديو المنشئ',
  'yes': 'نعم',
  'no': 'لا',
  'continue': 'متابعة',
  'back': 'الخلف',
  'next': 'التالي',
  'close': 'إغلاق',
  'download': 'تحميل',
  'share': 'مشاركة',
  'copy': 'نسخ',
  'mute': 'كتم الصوت',
  'unmute': 'تفعيل الصوت',
  'language': 'اللغة',
  'theme': 'السمة',
  'replay': 'إعادة',
  'photo.cafe': 'مقهى الزاوية — حيث تحولت تحيتنا الأولى إلى ضحك',
  'photo.cups': 'كوبان دافئان، بعد ظهر هادئ',
  'photo.paperplane': 'رسالة مطوية عبرت المدينة',
  'photo.constellation': 'مراقبة النجوم على بطانيتنا المفضلة',
  'photo.vinyl': 'الأغنية التي رقصنا عليها حتى الفجر',
  'photo.botanical': 'زهور برية قطفناها في نزهة طويلة',
  'finale.box.title': 'صندوق التذكارات الخاص بك',
  'finale.box.opening': 'جارٍ فتح صندوق التذكارات…',
  'finale.centerpiece.ring': 'خاتم لك',
  'finale.centerpiece.locket': 'ميدالية لك',
  'landing.edition': 'إصدار 2026',
  'landing.subtitle': 'قصة حب مكتوبة بالنور. صمِّم لحظة، وشاركها كرابط واحد — بدون خوادم، بدون تسجيل.',
  'landing.demo': '٠١ — عَرْض التَّجْرِبَة المُبَاشِرَة →',
  'landing.create': '٠٢ — اِبْنِ خَاصَّتَكَ →',
  'landing.privacy': 'لَا خَوَادِمَ · لَا تَسْجِيلَ · مَفْتُوح المَصْدَر MIT',
  'landing.fork': 'فُورك عَلَى غِيتْهَب',
  'scene1.title': 'العَرْض الأَوَّل',
  'scene1.subtitle': 'اقْتِرَاح زَوَاج فِي أَرْبَعَة مَشَاهِد',
  'scene1.start': 'ابْدَأ الرِّحْلَة →',
  'scene2.title': 'صَفْحَة الاتِّصَال',
  'scene2.subtitle': 'الإِطَارَات المُخْتَارَة',
  'scene2.continue': 'اقْطَعْ نَحْوَ السُّؤَال →',
  'scene2.back': '← ٠١',
  'contact.caption': 'التَّعْلِيق',
  'contact.date': 'التَّارِيخ',
  'contact.location': 'الْمَكَان',
}

export const translations: Record<LangId, Translations> = { en, fr, ar }

export const t = (lang: LangId, key: TranslationKey): string => {
  return translations[lang]?.[key] ?? translations.en[key] ?? key
}
