/* Atelier essai. Un argument = idée, explication, exemple, lien (français, arabe).
   L'idée commence par une minuscule : la page ajoute « Tout d'abord, », « Ensuite, »... */
const ROLES = {
  intro:['Introduction','مقدمة'], idee:['Idée','الفكرة'], expl:['Explication','الشرح'], ex:['Exemple du cours','مثال من الدرس'], lien:['Conclusion du paragraphe','خلاصة الفقرة'], concl:['Conclusion','خاتمة']
};
const ARGUMENTS = {
scribes:{n:'Écriture et pouvoir',p:[
 ['celui qui contrôle l’écriture possède le pouvoir.','من يتحكم في الكتابة يملك السلطة.'],
 ['En effet, celui qui sait lire et écrire peut gérer les comptes, les lois et les croyances.','فمن يعرف القراءة والكتابة يستطيع إدارة الحسابات والقوانين والمعتقدات.'],
 ['Par exemple, en Mésopotamie, l’écriture cunéiforme était réservée à une élite de scribes et de prêtres.','مثلا، في بلاد الرافدين، كانت الكتابة المسمارية حكرا على نخبة من الكتبة والكهنة.'],
 ['Le médium n’est donc pas neutre : il organise la société.','إذن الوسيلة ليست محايدة: إنها تنظّم المجتمع.']]},
alphabet:{n:'L’alphabet pour tous',p:[
 ['un nouveau médium peut ouvrir l’accès au savoir.','يمكن لوسيلة جديدة أن تفتح باب المعرفة.'],
 ['En effet, quand un système est simple, plus de personnes peuvent l’apprendre.','فعندما يكون النظام بسيطا، يستطيع عدد أكبر من الناس تعلّمه.'],
 ['Par exemple, l’alphabet phénicien n’a qu’une vingtaine de signes. Il est l’ancêtre des alphabets grec, latin et arabe.','مثلا، للأبجدية الفينيقية حوالي عشرين علامة فقط، وهي أصل الأبجديات اليونانية واللاتينية والعربية.'],
 ['Cette simplicité a donc démocratisé l’écrit.','هذه البساطة جعلت الكتابة متاحة للجميع.']]},
imprimerie:{n:'L’imprimerie diffuse le savoir',p:[
 ['l’imprimerie a permis de diffuser le savoir à grande échelle.','سمحت الطباعة بنشر المعرفة على نطاق واسع.'],
 ['En effet, un livre copié à la main est rare et lent à produire, alors qu’un livre imprimé existe en de nombreux exemplaires.','فالكتاب المنسوخ باليد نادر وبطيء الإنتاج، بينما الكتاب المطبوع يوجد في نسخ كثيرة.'],
 ['Par exemple, entre 1450 et 1500, environ huit millions de livres ont été imprimés en Europe grâce à la presse de Gutenberg.','مثلا، بين 1450 و1500، طُبع حوالي ثمانية ملايين كتاب في أوروبا بفضل مطبعة غوتنبرغ.'],
 ['L’imprimerie a donc réduit le contrôle d’une petite élite sur le savoir.','إذن قلّلت الطباعة من سيطرة نخبة صغيرة على المعرفة.']]},
pensee:{n:'Le médium change la pensée',p:[
 ['chaque médium transforme notre manière de penser.','كل وسيلة تغيّر طريقة تفكيرنا.'],
 ['En effet, nous ne réfléchissons pas de la même façon avec un livre et avec un écran.','فنحن لا نفكر بنفس الطريقة أمام كتاب وأمام شاشة.'],
 ['Par exemple, selon McLuhan, l’imprimerie favorise une pensée linéaire et analytique. En revanche, selon Neil Postman, la télévision privilégie l’émotion et le divertissement.','مثلا، حسب ماكلوهان، تشجّع الطباعة تفكيرا خطيا وتحليليا. في المقابل، حسب نيل بوستمان، يفضّل التلفزيون العاطفة والترفيه.'],
 ['Le médium agit donc sur l’esprit autant que le message.','إذن تؤثر الوسيلة في العقل بقدر ما تؤثر الرسالة.']]},
memoire:{n:'L’écriture libère l’esprit',p:[
 ['l’écriture a transformé l’esprit humain.','غيّرت الكتابة العقل البشري.'],
 ['En effet, quand une information est écrite, nous pouvons la relire, la comparer et la critiquer.','فعندما تكون المعلومة مكتوبة، نستطيع إعادة قراءتها ومقارنتها ونقدها.'],
 ['Par exemple, l’anthropologue Jack Goody décrit l’écriture comme un « amplificateur cognitif », qui rend possibles la philosophie et la science.','مثلا، يصف عالم الأنثروبولوجيا جاك غودي الكتابة بأنها «مضخّم معرفي» جعل الفلسفة والعلم ممكنين.'],
 ['Un outil de communication est donc aussi un outil de pensée.','إذن أداة الاتصال هي أيضا أداة للتفكير.']]},
telegraphe:{n:'Le télégraphe et la vitesse',p:[
 ['l’électricité a changé notre rapport à la distance.','غيّرت الكهرباء علاقتنا بالمسافة.'],
 ['En effet, le message n’a plus besoin d’un messager pour voyager.','فالرسالة لم تعد تحتاج إلى رسول لكي تسافر.'],
 ['Par exemple, selon James Carey, le télégraphe de Morse sépare pour la première fois la communication et le transport.','مثلا، حسب جيمس كاري، فصل تلغراف مورس لأول مرة بين الاتصال والنقل.'],
 ['Le monde devient donc plus petit, et l’information plus rapide.','إذن أصبح العالم أصغر والمعلومة أسرع.']]},
mecanismes:{n:'L’individu dans la foule',p:[
 ['l’individu change de comportement dans une foule.','يتغيّر سلوك الفرد داخل الحشد.'],
 ['En effet, il se sent anonyme et fort, il imite les autres et il réfléchit moins.','فهو يشعر بأنه مجهول وقوي، ويقلّد الآخرين ويفكر أقل.'],
 ['Par exemple, en 1895, Gustave Le Bon explique ce phénomène par trois mécanismes : l’anonymat, la contagion mentale et la suggestibilité.','مثلا، سنة 1895، فسّر غوستاف لوبون هذه الظاهرة بثلاث آليات: إخفاء الهوية والعدوى النفسية والقابلية للإيحاء.'],
 ['L’émotion collective remplace donc le raisonnement personnel.','إذن يحلّ الشعور الجماعي محلّ التفكير الشخصي.']]},
triptyque:{n:'Affirmer, répéter, propager',p:[
 ['les médias peuvent manipuler les masses avec des techniques très simples.','يمكن لوسائل الإعلام أن تتلاعب بالجماهير بتقنيات بسيطة جدا.'],
 ['En effet, une phrase courte et souvent répétée finit par sembler vraie.','فالجملة القصيرة التي تتكرر كثيرا تبدو في النهاية صحيحة.'],
 ['Par exemple, Gustave Le Bon décrit trois moyens : l’affirmation, la répétition et la contagion. On les retrouve aujourd’hui dans la publicité et sur les réseaux sociaux.','مثلا، يصف غوستاف لوبون ثلاث وسائل: التأكيد والتكرار والعدوى. ونجدها اليوم في الإشهار وعلى شبكات التواصل.'],
 ['Il faut donc demander des preuves avant de croire un message.','لذلك يجب أن نطلب الأدلة قبل تصديق أي رسالة.']]},
masse:{n:'La radio réunit les foules',p:[
 ['les médias de masse créent une émotion commune à distance.','تخلق وسائل الإعلام الجماهيرية شعورا مشتركا عن بعد.'],
 ['En effet, des millions de personnes reçoivent le même message au même moment.','فملايين الأشخاص يتلقّون نفس الرسالة في نفس اللحظة.'],
 ['Par exemple, en 1938, l’émission La Guerre des mondes d’Orson Welles a fait peur à des auditeurs qui croyaient à une vraie attaque.','مثلا، سنة 1938، أخاف برنامج «حرب العوالم» لأورسون ويلز مستمعين ظنّوا أن الهجوم حقيقي.'],
 ['Une foule psychologique peut donc exister sans être réunie dans la rue.','إذن يمكن أن يوجد حشد نفسي دون أن يجتمع في الشارع.']]},
emetteur:{n:'Chacun peut publier',p:[
 ['Internet donne la parole à tous.','يعطي الإنترنت الكلمة للجميع.'],
 ['En effet, chaque utilisateur peut produire, partager et commenter une information.','فكل مستعمل يستطيع إنتاج معلومة ومشاركتها والتعليق عليها.'],
 ['Par exemple, grâce à Wikipédia, à YouTube ou à Facebook, une personne seule peut toucher un public mondial.','مثلا، بفضل ويكيبيديا أو يوتيوب أو فيسبوك، يمكن لشخص واحد أن يصل إلى جمهور عالمي.'],
 ['La frontière entre l’émetteur et le récepteur disparaît donc.','إذن تختفي الحدود بين المُرسِل والمتلقي.']]},
bulle:{n:'Les bulles de filtres',p:[
 ['les algorithmes peuvent limiter notre liberté de penser.','يمكن للخوارزميات أن تحدّ من حرية تفكيرنا.'],
 ['En effet, les plateformes veulent garder notre attention. Elles montrent donc surtout des contenus que nous aimons déjà.','فالمنصات تريد الاحتفاظ بانتباهنا، لذلك تعرض خاصة محتويات نحبها من قبل.'],
 ['Par exemple, Eli Pariser appelle ce phénomène la « bulle de filtres » : l’usager ne voit presque plus les opinions différentes.','مثلا، يسمي إيلي باريزر هذه الظاهرة «فقاعة الترشيح»: لا يكاد المستعمل يرى الآراء المختلفة.'],
 ['Avoir beaucoup d’informations ne signifie donc pas être bien informé.','إذن كثرة المعلومات لا تعني أننا مطّلعون جيدا.']]},
public:{n:'Le public n’est pas passif',p:[
 ['le public n’est pas toujours passif.','الجمهور ليس سلبيا دائما.'],
 ['En effet, chaque personne comprend un message selon son expérience et son entourage.','فكل شخص يفهم الرسالة حسب تجربته ومحيطه.'],
 ['Par exemple, Stuart Hall montre que le public peut accepter, négocier ou refuser un message.','مثلا، يبيّن ستيوارت هول أن الجمهور يستطيع قبول الرسالة أو التفاوض معها أو رفضها.'],
 ['L’esprit critique reste donc possible face aux médias.','إذن يبقى الفكر النقدي ممكنا أمام وسائل الإعلام.']]},
ia:{n:'L’émetteur n’est plus humain',p:[
 ['l’intelligence artificielle introduit une rupture inédite.','يُدخل الذكاء الاصطناعي قطيعة لم يسبق لها مثيل.'],
 ['En effet, l’auteur d’un texte peut maintenant être une machine sans intention et sans émotion.','فصاحب النص يمكن أن يكون اليوم آلة بلا نية ولا مشاعر.'],
 ['Par exemple, les grands modèles de langage produisent des discours fluides grâce à des calculs statistiques.','مثلا، تنتج نماذج اللغة الكبيرة خطابات سلسة بفضل حسابات إحصائية.'],
 ['Pour la première fois, nous devons donc nous demander qui parle vraiment.','إذن لأول مرة يجب أن نتساءل: من يتكلم فعلا؟']]},
deepfake:{n:'La preuve disparaît',p:[
 ['les nouvelles technologies fragilisent la confiance.','تُضعف التقنيات الجديدة الثقة.'],
 ['En effet, une image ou une voix peut être fabriquée par une machine et sembler réelle.','فالصورة أو الصوت يمكن أن تصنعهما آلة ويبدوان حقيقيين.'],
 ['Par exemple, au XIXe siècle, la photographie était une preuve du réel. Aujourd’hui, à cause des deepfakes, elle ne suffit plus.','مثلا، في القرن 19 كانت الصورة دليلا على الواقع. أما اليوم، وبسبب الديب فيك، فلم تعد تكفي.'],
 ['Comme le dit Yuval Noah Harari, la question centrale devient donc : « est-ce vrai ? ».','وكما يقول يوفال نوح هراري، يصبح السؤال المركزي: «هل هذا صحيح؟».']]},
ingenieur:{n:'La responsabilité de l’ingénieur',p:[
 ['l’ingénieur a une responsabilité envers la société.','للمهندس مسؤولية تجاه المجتمع.'],
 ['En effet, ses choix techniques influencent ce que des millions de personnes voient et pensent.','فاختياراته التقنية تؤثر في ما يراه الملايين وما يفكرون فيه.'],
 ['Par exemple, un algorithme de recommandation peut encourager la colère, ou au contraire proposer des opinions variées.','مثلا، يمكن لخوارزمية توصية أن تشجّع الغضب، أو على العكس أن تقترح آراء متنوعة.'],
 ['Les compétences techniques doivent donc s’accompagner d’une réflexion éthique.','لذلك يجب أن ترافق المهارات التقنية تفكيرا أخلاقيا.']]},
shannon:{n:'Communiquer, c’est transmettre',p:[
 ['communiquer, c’est d’abord transmettre un signal.','التواصل هو أولا نقل إشارة.'],
 ['En effet, sans un canal et un code partagé, aucun message ne peut arriver.','فبدون قناة وشفرة مشتركة، لا يمكن لأي رسالة أن تصل.'],
 ['Par exemple, le modèle de Claude Shannon décrit une source, un émetteur, un canal, un bruit et un récepteur. Ce modèle est à la base de l’informatique.','مثلا، يصف نموذج كلود شانون مصدرا ومُرسِلا وقناة وتشويشا ومستقبِلا. وهذا النموذج أساس الإعلامية.'],
 ['La qualité technique est donc une condition nécessaire.','إذن الجودة التقنية شرط ضروري.']]},
paloalto:{n:'Communiquer, c’est créer une relation',p:[
 ['communiquer, c’est aussi créer une relation.','التواصل هو أيضا إنشاء علاقة.'],
 ['En effet, la même phrase peut être un conseil ou un ordre, selon le ton et la situation.','فنفس الجملة يمكن أن تكون نصيحة أو أمرا، حسب النبرة والموقف.'],
 ['Par exemple, pour Paul Watzlawick, « on ne peut pas ne pas communiquer » : même le silence a un sens.','مثلا، يرى بول فاتسلافيك أنه «لا يمكن ألا نتواصل»: حتى للصمت معنى.'],
 ['Le modèle technique ne suffit donc pas pour comprendre les humains.','إذن لا يكفي النموذج التقني لفهم البشر.']]},
papier:{n:'Les techniques voyagent',p:[
 ['les techniques naissent de la rencontre entre les cultures.','تولد التقنيات من لقاء الثقافات.'],
 ['En effet, aucune civilisation n’a tout inventé seule.','فلا توجد حضارة اخترعت كل شيء وحدها.'],
 ['Par exemple, le papier vient de Chine. Il passe ensuite par le monde arabo-musulman après 751, puis il arrive en Europe au XIIe siècle.','مثلا، جاء الورق من الصين، ثم مرّ بالعالم العربي الإسلامي بعد سنة 751، ثم وصل إلى أوروبا في القرن 12.'],
 ['L’histoire de la communication est donc une histoire partagée.','إذن تاريخ الاتصال تاريخ مشترك.']]},
humain:{n:'L’humain ne change pas',p:[
 ['la psychologie humaine reste la même malgré le progrès technique.','تبقى نفسية الإنسان نفسها رغم التقدم التقني.'],
 ['En effet, nous avons toujours besoin d’appartenir à un groupe, et l’émotion est souvent plus forte que la raison.','فنحن نحتاج دائما إلى الانتماء إلى مجموعة، والعاطفة غالبا أقوى من العقل.'],
 ['Par exemple, la contagion mentale décrite par Le Bon en 1895 ressemble à la diffusion très rapide de la colère sur les réseaux sociaux.','مثلا، العدوى النفسية التي وصفها لوبون سنة 1895 تشبه الانتشار السريع جدا للغضب على شبكات التواصل.'],
 ['Pour comprendre les nouveaux médias, il faut donc aussi connaître leur histoire.','لذلك، لفهم وسائل الإعلام الجديدة، يجب أيضا أن نعرف تاريخها.']]}
};

/* Sujets d'entraînement. intro et concl : trois phrases chacune [français, arabe]. */
const SUJETS = [
{id:'reseaux',q:'Les réseaux sociaux : liberté ou manipulation ?',ar:'شبكات التواصل: حرية أم تلاعب؟',plan:['emetteur','bulle','triptyque'],aussi:['public','masse','humain'],
 intro:[['De l’alphabet à Internet, chaque nouveau médium a transformé la société.','من الأبجدية إلى الإنترنت، غيّرت كل وسيلة جديدة المجتمع.'],['Aujourd’hui, les réseaux sociaux font partie de notre vie quotidienne : nous libèrent-ils, ou bien nous manipulent-ils ?','اليوم، شبكات التواصل جزء من حياتنا اليومية: فهل تحرّرنا أم تتلاعب بنا؟'],['Nous verrons d’abord les avantages de ces réseaux, puis leurs dangers.','سنرى أولا مزايا هذه الشبكات، ثم مخاطرها.']],
 concl:[['En conclusion, les réseaux sociaux portent à la fois une promesse de liberté et un risque de manipulation.','في الختام، تحمل شبكات التواصل في نفس الوقت وعدا بالحرية وخطرا بالتلاعب.'],['À mon avis, l’outil n’est pas le seul responsable : notre esprit critique est essentiel.','في رأيي، الأداة ليست المسؤولة الوحيدة: فكرنا النقدي أساسي.'],['On peut donc se demander si l’école apprend assez aux jeunes à comprendre les algorithmes.','يمكن إذن أن نتساءل: هل تعلّم المدرسة الشباب بما يكفي كيف يفهمون الخوارزميات؟']]},
{id:'lebon',q:'Les idées de Gustave Le Bon sont-elles encore valables à l’ère numérique ?',ar:'هل ما زالت أفكار غوستاف لوبون صالحة في العصر الرقمي؟',plan:['mecanismes','humain','public'],aussi:['triptyque','masse','bulle'],
 intro:[['En 1895, Gustave Le Bon publie Psychologie des foules, un livre qui marque la psychologie sociale.','سنة 1895، نشر غوستاف لوبون «سيكولوجية الجماهير»، وهو كتاب أثّر في علم النفس الاجتماعي.'],['À cette époque, Internet n’existe pas : ses idées peuvent-elles encore expliquer notre monde numérique ?','في ذلك الوقت لم يكن الإنترنت موجودا: فهل تستطيع أفكاره أن تفسّر عالمنا الرقمي؟'],['Nous présenterons d’abord sa théorie, puis nous montrerons son actualité et ses limites.','سنقدّم أولا نظريته، ثم نبيّن راهنيتها وحدودها.']],
 concl:[['En conclusion, les idées de Le Bon restent utiles pour comprendre les foules numériques.','في الختام، تبقى أفكار لوبون مفيدة لفهم الحشود الرقمية.'],['Cependant, à mon avis, il faut les utiliser avec prudence, car le public garde une capacité critique.','لكن في رأيي يجب استعمالها بحذر، لأن الجمهور يحتفظ بقدرة نقدية.'],['Il serait intéressant de se demander comment les plateformes peuvent encourager cette capacité.','ومن المهم أن نتساءل كيف يمكن للمنصات أن تشجّع هذه القدرة.']]},
{id:'pouvoir',q:'Celui qui maîtrise le médium maîtrise-t-il le pouvoir ?',ar:'هل من يتحكم في الوسيلة يتحكم في السلطة؟',plan:['scribes','imprimerie','bulle'],aussi:['alphabet','masse','public'],
 intro:[['Depuis l’Antiquité, l’information est une source de pouvoir.','منذ العصور القديمة، المعلومة مصدر للسلطة.'],['Mais celui qui contrôle le médium contrôle-t-il vraiment la société ?','لكن هل من يتحكم في الوسيلة يتحكم فعلا في المجتمع؟'],['Nous étudierons cette question à trois moments : l’écriture, l’imprimerie et le numérique.','سندرس هذا السؤال في ثلاث مراحل: الكتابة والطباعة والعالم الرقمي.']],
 concl:[['En conclusion, chaque révolution de la communication déplace le pouvoir.','في الختام، كل ثورة في الاتصال تنقل السلطة من مكان إلى آخر.'],['Hier, il appartenait aux scribes ; aujourd’hui, il appartient en partie à ceux qui créent les algorithmes.','بالأمس كانت للكتبة، واليوم هي جزئيا لمن يصنعون الخوارزميات.'],['À mon avis, une société démocratique doit donc contrôler et comprendre ses médias.','في رأيي، يجب إذن على المجتمع الديمقراطي أن يراقب وسائل إعلامه وأن يفهمها.']]},
{id:'mcluhan',q:'« Le médium façonne notre manière de penser. » Expliquez et discutez.',ar:'«الوسيلة تصوغ طريقة تفكيرنا». اشرح وناقش.',plan:['memoire','pensee','public'],aussi:['telegraphe','bulle','humain'],
 intro:[['Nous pensons souvent que les médias sont de simples outils.','نعتقد غالبا أن وسائل الاتصال مجرد أدوات.'],['Pourtant, Marshall McLuhan affirme que le médium façonne notre manière de penser : a-t-il raison ?','لكن مارشال ماكلوهان يؤكد أن الوسيلة تصوغ طريقة تفكيرنا: فهل هو على حق؟'],['Nous expliquerons d’abord cette idée avec des exemples historiques, puis nous montrerons ses limites.','سنشرح أولا هذه الفكرة بأمثلة تاريخية، ثم نبيّن حدودها.']],
 concl:[['En conclusion, l’histoire donne en grande partie raison à McLuhan : le médium influence notre esprit.','في الختام، يعطي التاريخ الحق لماكلوهان إلى حد كبير: الوسيلة تؤثر في عقولنا.'],['Cependant, l’être humain peut garder une distance critique.','لكن الإنسان يستطيع أن يحافظ على مسافة نقدية.'],['Reste à savoir comment l’intelligence artificielle va transformer notre pensée.','ويبقى أن نعرف كيف سيغيّر الذكاء الاصطناعي تفكيرنا.']]},
{id:'comparer',q:'L’imprimerie et Internet : deux révolutions comparables ?',ar:'الطباعة والإنترنت: هل هما ثورتان متشابهتان؟',plan:['imprimerie','emetteur','pensee'],aussi:['telegraphe','bulle','alphabet'],
 intro:[['L’imprimerie au XVe siècle et Internet au XXe siècle ont profondément changé le monde.','غيّرت الطباعة في القرن 15 والإنترنت في القرن 20 العالم بعمق.'],['Peut-on comparer ces deux révolutions ?','هل يمكن المقارنة بين هاتين الثورتين؟'],['Nous montrerons que les deux diffusent le savoir, mais que leurs effets sont différents.','سنبيّن أن الاثنتين تنشران المعرفة، لكن آثارهما مختلفة.']],
 concl:[['En conclusion, ces deux révolutions ont un point commun : elles ouvrent l’accès au savoir.','في الختام، للثورتين نقطة مشتركة: إنهما تفتحان باب المعرفة.'],['Mais Internet va plus loin, car il transforme chaque lecteur en auteur.','لكن الإنترنت يذهب أبعد، لأنه يحوّل كل قارئ إلى كاتب.'],['À mon avis, cette liberté demande aussi plus de responsabilité.','في رأيي، تتطلب هذه الحرية أيضا مسؤولية أكبر.']]},
{id:'ia',q:'L’intelligence artificielle : une vraie rupture dans l’histoire de la communication ?',ar:'الذكاء الاصطناعي: هل هو قطيعة حقيقية في تاريخ الاتصال؟',plan:['ia','deepfake','humain'],aussi:['ingenieur','pensee','triptyque'],
 intro:[['Depuis 2020, l’intelligence artificielle générative écrit des textes, crée des images et imite des voix.','منذ 2020، يكتب الذكاء الاصطناعي التوليدي نصوصا ويصنع صورا ويقلّد أصواتا.'],['S’agit-il d’une simple évolution ou d’une véritable rupture ?','هل هو مجرد تطوّر أم قطيعة حقيقية؟'],['Nous verrons d’abord ce qui est nouveau, puis ce qui ne change pas.','سنرى أولا ما هو جديد، ثم ما لا يتغيّر.']],
 concl:[['En conclusion, l’intelligence artificielle est une rupture, car l’émetteur peut désormais être une machine.','في الختام، الذكاء الاصطناعي قطيعة لأن المُرسِل يمكن أن يكون اليوم آلة.'],['Mais nos émotions et nos faiblesses restent humaines.','لكن مشاعرنا ونقاط ضعفنا تبقى بشرية.'],['À mon avis, la meilleure réponse est donc une véritable éducation au numérique.','في رأيي، أفضل جواب هو إذن تربية رقمية حقيقية.']]},
{id:'ingenieur',q:'Pourquoi un ingénieur informaticien doit-il connaître l’histoire de la communication ?',ar:'لماذا يجب على مهندس الإعلامية أن يعرف تاريخ الاتصال؟',plan:['shannon','humain','ingenieur'],aussi:['paloalto','papier','deepfake'],
 intro:[['Un ingénieur informaticien crée des outils utilisés par des millions de personnes.','يصنع مهندس الإعلامية أدوات يستعملها ملايين الناس.'],['Mais les connaissances techniques sont-elles suffisantes pour bien faire ce métier ?','لكن هل تكفي المعارف التقنية لإتقان هذه المهنة؟'],['Nous montrerons que l’histoire de la communication aide à comprendre la technique, l’être humain et la responsabilité.','سنبيّن أن تاريخ الاتصال يساعد على فهم التقنية والإنسان والمسؤولية.']],
 concl:[['En conclusion, l’histoire de la communication n’est pas un luxe pour un informaticien.','في الختام، تاريخ الاتصال ليس ترفا بالنسبة إلى الإعلامي.'],['Elle lui apprend que chaque outil transforme la société.','إنه يعلّمه أن كل أداة تغيّر المجتمع.'],['À mon avis, les meilleurs ingénieurs associent donc les sciences et l’humain.','في رأيي، أفضل المهندسين يجمعون إذن بين العلوم والإنسان.']]},
{id:'transmettre',q:'Communiquer, est-ce seulement transmettre une information ?',ar:'هل التواصل هو فقط نقل معلومة؟',plan:['shannon','paloalto','public'],aussi:['masse','pensee','mecanismes'],
 intro:[['Nous envoyons des messages tous les jours, souvent sans y réfléchir.','نرسل رسائل كل يوم، غالبا دون تفكير.'],['Mais communiquer, est-ce seulement transmettre une information ?','لكن هل التواصل هو فقط نقل معلومة؟'],['Nous présenterons d’abord le modèle technique de Shannon, puis nous verrons le rôle de la relation et du public.','سنقدّم أولا نموذج شانون التقني، ثم نرى دور العلاقة والجمهور.']],
 concl:[['En conclusion, transmettre est nécessaire, mais cela ne suffit pas.','في الختام، النقل ضروري لكنه لا يكفي.'],['Communiquer, c’est aussi créer une relation et construire un sens.','التواصل هو أيضا إنشاء علاقة وبناء معنى.'],['À mon avis, les outils numériques doivent donc respecter cette dimension humaine.','في رأيي، يجب إذن أن تحترم الأدوات الرقمية هذا البعد الإنساني.']]}
];
const LIAISONS = ['Tout d’abord, ','Ensuite, ','Enfin, '];
const LIAISONS_AR = ['أولا، ','ثم، ','وأخيرا، '];

/* Phrases prêtes : fonction, arabe, [phrase avec …, arabe] */
const BOITE = [
['Commencer','للبداية',[['Depuis toujours, les êtres humains cherchent à communiquer.','منذ القدم، يسعى البشر إلى التواصل.'],['Aujourd’hui, … occupe une place importante dans notre société.','اليوم، يحتل … مكانة مهمة في مجتمعنا.'],['On peut donc se demander si …','يمكن إذن أن نتساءل هل …'],['Nous verrons d’abord …, puis …','سنرى أولا … ثم …']]],
['Citer un auteur','لذكر مؤلف',[['Selon …, …','حسب …، …'],['Pour …, … est …','بالنسبة إلى …، … هو …'],['Comme le montre …, …','كما يبيّن …، …']]],
['Expliquer','للشرح',[['En effet, …','ففعلا، …'],['Autrement dit, …','بعبارة أخرى، …'],['Cela signifie que …','هذا يعني أن …']]],
['Donner un exemple','لإعطاء مثال',[['Par exemple, …','مثلا، …'],['C’est le cas de …','وهذه حالة …'],['On le voit avec …','نرى ذلك مع …']]],
['Ajouter','للإضافة',[['De plus, …','بالإضافة إلى ذلك، …'],['Non seulement …, mais aussi …','ليس فقط … بل أيضا …']]],
['Opposer','للمعارضة',[['Cependant, …','لكن، …'],['En revanche, …','في المقابل، …'],['D’un côté, … ; de l’autre, …','من جهة، …؛ ومن جهة أخرى، …']]],
['Cause et conséquence','السبب والنتيجة',[['… car …','… لأن …'],['Grâce à … (effet positif)','بفضل … (إيجابي)'],['À cause de … (effet négatif)','بسبب … (سلبي)'],['C’est pourquoi …','لهذا السبب …']]],
['Donner son avis','لإعطاء الرأي',[['À mon avis, …','في رأيي، …'],['Je pense que … (+ indicatif)','أظن أن …']]],
['Finir','للخاتمة',[['En conclusion, …','في الختام، …'],['On peut enfin se demander si …','يمكن أخيرا أن نتساءل هل …']]]
];

/* Relecture : motif, conseil, arabe. Les limites de mots tiennent compte des accents. */
const motif = src => new RegExp('(?<![\\p{L}])(?:' + src + ')(?![\\p{L}])', 'giu');
const PIEGES = [
[motif('(?:les|des|aux|ces|nos|ses|leurs) (?:média|medias|media|foule|réseau|livre|individu|algorithme|idée|émotion|machine|auteur|image|société|technique|théorie|plateforme|message|opinion|système)'),'Après les, des, ces, nos, le nom prend un « s » (ou un « x » : les réseaux).','بعد les وdes وces، الاسم يكون في الجمع.'],
[motif('(?:beaucoup|trop|peu|plus|moins) des'),'Après beaucoup, plus, moins, trop, peu, on met « de » : beaucoup de livres.','بعد هذه الكلمات نكتب de وليس des.'],
[motif('malgré que'),'Écris « bien que » + subjonctif, ou « malgré » + nom.','استعمل malgré + اسم.'],
[motif('si ils?'),'Écris « s’il », « s’ils ».','نكتب s’il وليس si il.'],
[motif('(?:de|je|ne|que|me|te|se|jusque|lorsque) [aeéèêiouâîy]\\p{L}*'),'Devant une voyelle, on coupe : d’abord, j’ai, qu’il, n’est.','قبل حرف متحرك نحذف e ونضع الفاصلة العليا.'],
[motif('l[ea] (?!on(?:z|\\p{L}*ième)|oui|un(?!\\p{L}))[aeéèêiouâî]\\p{L}*'),'Devant une voyelle, « le » et « la » deviennent « l’ » : l’écriture, l’imprimerie.','قبل حرف متحرك: l’écriture.'],
[motif('à cause que'),'Écris « parce que ».','اكتب parce que.'],
[motif('(?:ils|elles) (?:est|a|peut|doit|veut|fait|va|change|utilise|pense|donne|crée|permet)'),'« Ils » et « elles » demandent un verbe au pluriel : ils sont, ils ont, ils changent.','مع ils وelles الفعل في الجمع.'],
[motif('(?:les gens|les médias|les réseaux sociaux|les hommes) (?:est|a|peut|doit|veut|fait|va|change|utilise|pense|donne|crée|permet|influence)'),'Le sujet est au pluriel, donc le verbe aussi : les médias changent, les gens peuvent.','الفاعل جمع، إذن الفعل جمع.'],
[motif('plus (?:meilleure?s?|pires?)'),'Écris « meilleur », « pire », sans « plus ».','بدون plus.'],
[motif('(?:les gens|la foule|le public|les médias|la société|la télévision|l[’\']individu|internet|l[’\']écriture) (?:ils?|elles?)'),'Ne répète pas le sujet : « La foule croit », et non « La foule elle croit ».','لا تكرّر الفاعل بضمير كما في العربية.'],
[motif('je pense que [^.!?]* (?:soit|puisse|ait)'),'Après « je pense que », on met l’indicatif : je pense que c’est, qu’il peut.','بعد je pense que نستعمل الصيغة العادية (indicatif).'],
[motif('(?:c[’\']est les|c[’\']est des)'),'Écris « ce sont les », « ce sont des ».','مع الجمع نكتب ce sont.'],
[/(?:^|[.!?]\s+)\p{Ll}/gu,'Une phrase commence par une majuscule.','تبدأ الجملة بحرف كبير.']
];
