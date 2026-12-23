'use strict';
(()=>{
const entries=`
Voice settings and sources|Réglages vocaux et sources|إعدادات الصوت والمصادر
Gemini quota|Quota Gemini|حصة Gemini
OKS NOTES quota|Quota OKS NOTES|حصة الموقع
My API key|Ma clé API|مفتاحي الشخصي
Use my key|Utiliser ma clé|استعمال مفتاحي
Remove key|Retirer la clé|إزالة المفتاح
Your key and messages go through OKS NOTES to Google. Usage counts toward your Google project and may incur charges. The key is cleared on reload.|La clé et les messages transitent par OKS NOTES vers Google. Votre projet Google consomme son quota et peut être facturé. La clé est effacée au rechargement.|المفتاح والرسائل كيدوزو عبر الموقع لـ Google. الاستهلاك من حصة مشروعك وقد تكون عليه مصاريف. المفتاح كيتمسح ملي كتعاود تحمّل الصفحة.
Key ready for the next question.|Clé prête pour la prochaine question.|المفتاح واجد للسؤال الجاي.
Check your personal API key.|Vérifiez votre clé API personnelle.|تأكد من مفتاح Gemini الشخصي ديالك.
Personal quota limit reached.|Limite de votre quota atteinte.|وصلتي لحد الاستعمال ديال مشروعك.
Personal Gemini unavailable. Try again later.|Gemini personnel indisponible. Réessayez plus tard.|تعذّر الاتصال بمشروعك ديال Gemini. عاود حاول من بعد.

Log in|Se connecter|تسجيل الدخول
Try again|Réessayer|إعادة المحاولة
My account|Mon compte|حسابي
Personal workspace|Espace personnel|مساحتي الشخصية
Task views|Vues des tâches|عرض المهام
All tasks|Toutes les tâches|كل المهام
Today|Aujourd’hui|اليوم
Upcoming|À venir|القادمة
Completed|Terminées|المكتملة
Notes|Notes|الملاحظات
Calendar|Calendrier|التقويم
Statistics|Statistiques|الإحصائيات
Trash|Corbeille|سلة المهملات
My workspace|Mon espace|مساحتي
OKS Voice|Assistant vocal OKS|مساعد OKS الصوتي
check-ins|suivis|مرات الإنجاز
Move up|Monter|تحريك لأعلى
Move down|Descendre|تحريك لأسفل
Focus|Concentration|التركيز
Install app|Installer l’application|تثبيت التطبيق
Log out|Se déconnecter|تسجيل الخروج
+ New task|+ Nouvelle tâche|+ مهمة جديدة
Offline — showing previously loaded data. Reconnect to save changes.|Hors ligne — données chargées précédemment. Reconnectez-vous pour enregistrer.|بلا إنترنت — البيانات المحملة سابقاً. اتصل بالإنترنت للحفظ.
Task overview|Aperçu des tâches|نظرة عامة على المهام
Total|Total|المجموع
Remaining|Restantes|المتبقية
Task progress|Progression|تقدم المهام
Your list|Votre liste|قائمتك
Search your tasks|Rechercher vos tâches|البحث في مهامك
Search tasks|Rechercher|بحث في المهام
Filter status|Filtrer par état|تصفية الحالة
Any status|Tous les statuts|كل الحالات
Pending|En attente|قيد الانتظار
Sort tasks|Trier les tâches|ترتيب المهام
Newest first|Plus récentes|الأحدث
Due date|Échéance|الموعد
Priority|Priorité|الأولوية
Manual order|Ordre manuel|ترتيب يدوي
Category|Catégorie|الفئة
All categories|Toutes les catégories|كل الفئات
Loading your tasks…|Chargement de vos tâches…|جاري تحميل المهام…
Connecting…|Connexion…|جاري الاتصال…
Refresh|Actualiser|تحديث
Export backup|Exporter la sauvegarde|تصدير النسخة الاحتياطية
Import backup|Importer la sauvegarde|استيراد نسخة احتياطية
Import previous local tasks|Importer les anciennes tâches locales|استيراد المهام المحلية السابقة
Social links|Réseaux sociaux|روابط التواصل
Add task|Ajouter une tâche|إضافة مهمة
Type|Type|النوع
Task|Tâche|مهمة
Note|Note|ملاحظة
Title|Titre|العنوان
Write a task|Écrire une tâche|اكتب مهمة
Note (optional)|Note (facultative)|ملاحظة (اختيارية)
Extra details|Détails supplémentaires|تفاصيل إضافية
Category / folder|Catégorie / dossier|الفئة / المجلد
e.g. School|ex. Études|مثلاً الدراسة
Normal|Normale|عادية
High|Haute|عالية
Low|Basse|منخفضة
Repeat|Répéter|التكرار
Never|Jamais|أبداً
Daily|Quotidien|يومياً
Weekly|Hebdomadaire|أسبوعياً
Monthly|Mensuel|شهرياً
Reminder|Rappel|التذكير
Checklist / subtasks (one per line)|Sous-tâches (une par ligne)|المهام الفرعية (واحدة في كل سطر)
First step|Première étape|الخطوة الأولى
Cancel|Annuler|إلغاء
Save task|Enregistrer la tâche|حفظ المهمة
My profile|Mon profil|ملفي الشخصي
Profile picture|Photo de profil|صورة الحساب
Remove picture|Supprimer la photo|حذف الصورة
Display name|Nom affiché|الاسم الظاهر
Your name|Votre nom|اسمك
Age (optional)|Âge (facultatif)|العمر (اختياري)
Not specified|Non précisé|غير محدد
Appearance|Apparence|المظهر
System — follow your device|Système — suivre l’appareil|النظام — حسب جهازك
Light|Clair|فاتح
Dark|Sombre|داكن
System follows your computer or phone automatically.|Le thème suit automatiquement votre appareil.|المظهر يتبع إعدادات جهازك تلقائياً.
Language|Langue|اللغة
Account email|E-mail du compte|بريد الحساب
Your account sign-in is managed by ChatGPT. Your profile is private.|La connexion est gérée par ChatGPT. Votre profil est privé.|تسجيل الدخول تتم إدارته عبر ChatGPT. ملفك الشخصي خاص.
Save profile|Enregistrer le profil|حفظ الحساب
Install OKS NOTES|Installer OKS NOTES|تثبيت OKS NOTES
Open this website in Safari, tap Share, then Add to Home Screen.|Ouvrez Safari, puis Partager et Ajouter à l’écran d’accueil.|افتح الموقع في Safari واضغط مشاركة ثم إضافة للشاشة الرئيسية.
Open in Chrome, open the menu, then Install app or Add to Home Screen.|Ouvrez Chrome, puis le menu et Installer l’application.|افتح Chrome ثم القائمة واختر تثبيت التطبيق أو الإضافة للشاشة الرئيسية.
Sign in with the same account to access your tasks. Internet is needed for syncing.|Connectez-vous au même compte pour accéder à vos tâches. Internet est nécessaire pour la synchronisation.|سجل الدخول بنفس الحساب للوصول لمهامك. المزامنة تحتاج الإنترنت.
Close|Fermer|إغلاق
Focus mode|Mode concentration|وضع التركيز
Make time for what matters.|Du temps pour l’essentiel.|خصص وقتاً لما يهمك.
Hours|Heures|الساعات
Minutes|Minutes|الدقائق
Set time|Définir la durée|تحديد المدة
25 min|25 min|25 دقيقة
5 min|5 min|5 دقائق
1 hour|1 heure|ساعة
24 hours|24 heures|24 ساعة
Start|Démarrer|بدء
Pause|Pause|إيقاف مؤقت
Reset|Réinitialiser|إعادة ضبط
− 5 min|− 5 min|− 5 دقائق
+ 5 min|+ 5 min|+ 5 دقائق
Enable alerts|Activer les alertes|تفعيل الإشعارات
Focus music|Musique de concentration|موسيقى التركيز
Play music from YouTube or generate a quiet rain-like background sound.|Écoutez YouTube ou un bruit de pluie apaisant.|استمع لموسيقى YouTube أو لصوت المطر الهادئ.
Track or playlist name|Nom du morceau ou de la playlist|اسم المقطع أو القائمة
YouTube link|Lien YouTube|رابط يوتيوب
Collection|Collection|المجموعة
e.g. Study|ex. Études|مثلاً المراجعة
Add music|Ajouter une musique|إضافة موسيقى
Shuffle|Aléatoire|تشغيل عشوائي
Repeat off|Répétition désactivée|التكرار متوقف
Repeat on|Répétition activée|التكرار مفعل
Stop music|Arrêter la musique|إيقاف الموسيقى
Rain sound|Bruit de pluie|صوت المطر
Stop rain|Arrêter la pluie|إيقاف المطر
Rain volume|Volume de pluie|صوت المطر
My Day|Ma journée|يومي
Habits|Habitudes|العادات
Goals|Objectifs|الأهداف
Templates|Modèles|القوالب
Study|Révision|المراجعة
Scan|Numériser|مسح ضوئي
Private notes|Notes privées|ملاحظات خاصة
Shared|Partagés|المشاركة
History|Historique|السجل
Saved to your account.|Enregistré sur votre compte.|محفوظ في حسابك.
Sign in first.|Connectez-vous d’abord.|سجل الدخول أولاً.
Wait for the current save.|Attendez la fin de l’enregistrement.|انتظر انتهاء الحفظ.
Due today or overdue|Dues aujourd’hui ou en retard|مهام اليوم والمتأخرة
Complete|Terminer|إكمال
Nothing due. Take a moment to plan your next task.|Rien à faire pour le moment. Planifiez votre prochaine tâche.|لا توجد مهام مستحقة. خطط لمهمتك القادمة.
Open tasks|Tâches ouvertes|المهام المفتوحة
Today’s focus|Concentration du jour|تركيز اليوم
Check in daily. Your last seven days stay visible.|Cochez chaque jour. Les sept derniers jours restent visibles.|سجل إنجازك يومياً. آخر سبعة أيام تبقى ظاهرة.
New habit|Nouvelle habitude|عادة جديدة
Read 20 minutes|Lire 20 minutes|القراءة 20 دقيقة
Add habit|Ajouter une habitude|إضافة عادة
Undo today|Annuler aujourd’hui|تراجع عن اليوم
Done today|Fait aujourd’hui|تم اليوم
Remove|Supprimer|حذف
Remove this habit?|Supprimer cette habitude ?|هل تريد حذف هذه العادة؟
Goal|Objectif|هدف
Finish a course|Terminer un cours|إكمال دورة
Target|Cible|الهدف العددي
Add goal|Ajouter un objectif|إضافة هدف
Remove goal?|Supprimer cet objectif ?|هل تريد حذف الهدف؟
Weekly plan|Plan hebdomadaire|خطة أسبوعية
Study session|Séance de révision|جلسة مراجعة
Project plan|Plan de projet|خطة المشروع
Budget tracker|Suivi du budget|متابعة الميزانية
Meeting notes|Notes de réunion|ملاحظات الاجتماع
Use template|Utiliser ce modèle|استخدام القالب
Reconnect first.|Reconnectez-vous d’abord.|اتصل بالإنترنت أولاً.
Question|Question|السؤال
Answer|Réponse|الجواب
Add flashcard|Ajouter une fiche|إضافة بطاقة مراجعة
Add a question and answer to begin active recall.|Ajoutez une question et sa réponse pour commencer.|أضف سؤالاً وجواباً لبدء المراجعة.
Show question|Afficher la question|إظهار السؤال
Reveal answer|Révéler la réponse|إظهار الجواب
Review again|À revoir|إعادة المراجعة
I knew it|Je connaissais|كنت أعرف الجواب
Previous|Précédent|السابق
Next|Suivant|التالي
Remove flashcard?|Supprimer cette fiche ?|هل تريد حذف البطاقة؟
Choose a photo of a document. On devices supporting on-device text detection, text is extracted locally. Otherwise paste the text manually.|Choisissez une photo. Si la reconnaissance locale est disponible, le texte sera extrait. Sinon collez-le manuellement.|اختر صورة وثيقة. إذا كان الجهاز يدعم قراءة النصوص محلياً، سيتم استخراج النص؛ وإلا الصقه يدوياً.
Extracted or pasted text|Texte extrait ou collé|النص المستخرج أو الملصق
Choose an image smaller than 10 MB.|Choisissez une image de moins de 10 Mo.|اختر صورة أصغر من 10 ميغابايت.
Text extracted. Review it.|Texte extrait. Vérifiez-le.|تم استخراج النص. راجعه.
No text found.|Aucun texte trouvé.|لم يتم العثور على نص.
Text detection failed. Paste text manually.|Échec de la reconnaissance. Collez le texte manuellement.|تعذر استخراج النص. الصقه يدوياً.
Automatic OCR is unavailable in this browser.|La reconnaissance automatique est indisponible dans ce navigateur.|القراءة التلقائية للصور غير متاحة في هذا المتصفح.
Use as note|Utiliser comme note|حفظ كملاحظة
Scanned document|Document numérisé|وثيقة ممسوحة
Private notes use a separate passphrase and are encrypted before saving. If you forget that passphrase, these notes cannot be recovered.|Les notes privées sont chiffrées avec une phrase secrète. Si vous l’oubliez, elles seront irrécupérables.|الملاحظات الخاصة مشفرة بعبارة سرية. إذا نسيتها فلن تتمكن من استعادتها.
Private title|Titre privé|عنوان خاص
Private note|Note privée|ملاحظة خاصة
Passphrase (at least 12 characters)|Phrase secrète (12 caractères minimum)|عبارة سرية (12 حرفاً على الأقل)
Encrypt and save|Chiffrer et enregistrer|تشفير وحفظ
Use at least 12 characters.|Utilisez au moins 12 caractères.|استعمل 12 حرفاً على الأقل.
Encrypted note|Note chiffrée|ملاحظة مشفرة
Unlock|Déverrouiller|فتح القفل
Enter the note passphrase|Saisissez la phrase secrète|أدخل العبارة السرية
Lock|Verrouiller|قفل
Incorrect passphrase or damaged note.|Phrase secrète incorrecte ou note endommagée.|العبارة خاطئة أو الملاحظة تالفة.
Delete|Supprimer|حذف
Permanently delete this encrypted note?|Supprimer définitivement cette note chiffrée ?|هل تريد حذف هذه الملاحظة المشفرة نهائياً؟
Share a live, read-only item with an exact email address. The recipient must also have access to this private preview. You can revoke access anytime.|Partagez un élément en lecture seule avec une adresse précise. Le destinataire doit avoir accès à cet aperçu privé. L’accès est révocable.|شارك عنصراً للقراءة فقط مع بريد محدد. يجب أن يكون للمستلم وصول للنسخة الخاصة، ويمكنك إلغاء المشاركة في أي وقت.
Choose item|Choisir un élément|اختر عنصراً
Recipient email|E-mail du destinataire|بريد المستلم
Share item|Partager|مشاركة العنصر
Shared by me|Partagés par moi|شاركتها أنا
Deleted item|Élément supprimé|عنصر محذوف
Revoke|Révoquer|إلغاء المشاركة
No shared items.|Aucun élément partagé.|لا توجد عناصر مشتركة.
Shared with me|Partagés avec moi|تمت مشاركتها معي
No incoming items.|Aucun élément reçu.|لا توجد عناصر واردة.
Review the previous 20 saved versions of a task or note.|Consultez les 20 dernières versions enregistrées.|راجع آخر 20 نسخة محفوظة من مهمة أو ملاحظة.
No previous versions yet.|Aucune version précédente.|لا توجد نسخ سابقة.
Restore|Restaurer|استعادة
Restore this version? Your current version will be saved in history.|Restaurer cette version ? La version actuelle sera conservée.|استعادة هذه النسخة؟ ستبقى النسخة الحالية في السجل.
Choose an accent while keeping the original OKS NOTES identity. The theme still follows your profile settings.|Choisissez une couleur tout en conservant l’identité OKS NOTES. Le thème suit votre profil.|اختر لوناً مع الحفاظ على هوية OKS NOTES. المظهر يتبع إعدادات حسابك.
Original|Original|الأصلي
Forest|Forêt|الغابة
Ocean|Océan|المحيط
Rose|Rose|وردي
Comfortable spacing|Espacement confortable|مسافات مريحة
Focus session completed.|Séance terminée.|انتهت جلسة التركيز.
Enter a valid duration (up to 9999 hours).|Saisissez une durée valide (9999 heures maximum).|أدخل مدة صالحة (حتى 9999 ساعة).
Enter whole hours and 0–59 minutes.|Entrez des heures entières et 0–59 minutes.|أدخل ساعات صحيحة ودقائق بين 0 و59.
Notifications unavailable on this device.|Notifications indisponibles sur cet appareil.|الإشعارات غير متاحة على هذا الجهاز.
Alerts enabled while the app is open.|Alertes activées lorsque l’application est ouverte.|الإشعارات مفعلة أثناء فتح التطبيق.
Notifications not enabled.|Notifications non activées.|لم يتم تفعيل الإشعارات.
Notifications unavailable.|Notifications indisponibles.|الإشعارات غير متاحة.
Open in YouTube|Ouvrir sur YouTube|فتح في يوتيوب
Play|Lire|تشغيل
Find on YouTube|Rechercher sur YouTube|البحث في يوتيوب
Open the matching video on YouTube, then add its link to play inside OKS NOTES.|Ouvrez la vidéo sur YouTube, puis ajoutez son lien.|افتح المقطع في يوتيوب ثم أضف رابطه لتشغيله داخل OKS NOTES.
Playback and volume are managed by the YouTube player.|La lecture et le volume sont gérés par YouTube.|التشغيل ومستوى الصوت من مشغل يوتيوب.
Use a valid YouTube video or playlist link.|Utilisez un lien YouTube valide.|استعمل رابط فيديو أو قائمة يوتيوب صالحاً.
Playlist updated.|Playlist mise à jour.|تم تحديث قائمة التشغيل.
Audio is unavailable on this device.|Audio indisponible sur cet appareil.|الصوت غير متاح على هذا الجهاز.
Strings|Cordes|وتريات
Piano|Piano|بيانو
Chill|Détente|هادئة
Rain|Pluie|مطر
Instrumental|Instrumental|موسيقى آلية
My music|Ma musique|موسيقاي
Talk to OKS|Parler à OKS|تحدث مع OKS
Start microphone|Activer le micro|تشغيل الميكروفون
Stop microphone|Arrêter le micro|إيقاف الميكروفون
Send|Envoyer|إرسال
Hands-free conversation|Conversation mains libres|محادثة صوتية بدون لمس
Speak replies|Lire les réponses|قراءة الردود صوتياً
Clear conversation|Effacer la conversation|مسح المحادثة
Ask about your day, the weather, or a task.|Posez une question sur votre journée, la météo ou une tâche.|اسأل عن يومك أو الطقس أو إضافة مهمة.
Type or speak a message…|Écrivez ou dictez un message…|اكتب أو تحدث…
Try: What's the weather in Marrakech?|Exemple : Quel temps fait-il à Marrakech ?|مثلاً: كيفاش الجو فمراكش؟
Voice recognition depends on the browser. Your browser may process audio externally.|La reconnaissance dépend du navigateur, qui peut traiter l’audio à l’extérieur.|التعرف الصوتي يعتمد على المتصفح، وقد يعالج مزود المتصفح الصوت خارج الجهاز.
Weather: Open-Meteo (test preview)|Météo : Open-Meteo (aperçu test)|الطقس: Open-Meteo (نسخة تجريبية)
Use your own API key for this session. Messages are sent to Google Gemini. Your key is not saved.|Utilisez votre clé API pour cette session. Les messages sont envoyés à Google Gemini. Votre clé n’est pas enregistrée.|استعمل مفتاح API ديالك لهاد الجلسة. الرسائل كتتصيفط لـ Google Gemini والمفتاح ما كيتحفظش.
Messages are sent to Google Gemini when enabled. The server keeps the API key private.|Les messages sont envoyés à Google Gemini si activé. La clé API reste privée sur le serveur.|إلا فعلتي Gemini، الرسائل كتتصيفط لـ Google. مفتاح API كيبقى سري فالسيرفر.
Created by Walid Bouchama · OKS NOTES|Créé par Walid Bouchama · OKS NOTES|من تطوير وليد بوشامة · OKS NOTES
Gemini API key|Clé API Gemini|مفتاح Gemini API
Connect Gemini|Connecter Gemini|ربط Gemini
Disconnect|Déconnecter|قطع الاتصال
Create API key|Créer une clé API|إنشاء مفتاح API
Voice language|Langue vocale|لغة الصوت
Match site language|Langue du site|لغة الموقع
Topic searches go to Wikipedia when enabled.|Les sujets recherchés sont envoyés à Wikipédia si activé.|إلا فعلتي ويكيبيديا، عنوان البحث كيتصيفط ليها.
Confirm task|Confirmer la tâche|تأكيد المهمة
Edit before saving|Modifier avant d’enregistrer|تعديل قبل الحفظ
`;
const dict=new Map(entries.trim().split('\n').map(line=>{const [en,fr,ar]=line.split('|');return [en,{fr,ar}]}));
let selected='en',original=[];
function t(text,lang=selected){return typeof text==='string'?(dict.get(text)?.[lang]||text):text;}
function scan(){const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){const k=n.nodeValue.trim();if(dict.has(k))original.push([n,n.nodeValue,k]);}for(const e of document.querySelectorAll('[placeholder],[aria-label],[title]'))for(const a of ['placeholder','aria-label','title']){const v=e.getAttribute(a);if(dict.has(v))original.push([e,a,v]);}}
function apply(lang){selected=lang;if(!original.length)scan();for(const [n,a,k] of original){if(!n.isConnected)continue;if(n.nodeType===3)n.nodeValue=a.replace(k,t(k));else n.setAttribute(a,t(k));}window.dispatchEvent(new CustomEvent('oks-language',{detail:lang}));}
window.OKSI18n={t,apply,scan};scan();
})();
