# كلود يتصل فيك · Call Me

**By AMANI.AI**
[YouTube](https://youtube.com/@amani_ai_ar) · [Telegram](https://t.me/amani_ai_ar)

<p align="center"><img src="demo.jpg" alt="Claude calling the phone" width="260"></p>

مهارة لـ Claude Code تخليه **يتصل على تلفونك** لما يخلص مهمة طويلة. تعطونه الشغل، وتقومون من عند اللابتوب، ولما يخلص يرن تلفونكم ويقول لكم إن المهمة خلصت.

المكالمة حقيقية على رقمكم العادي، عن طريق شركة Twilio الرسمية، بدون تطبيقات اتصال غريبة وبدون سيرفرات لأشخاص ما تعرفونهم.

## شو تسوي المهارة
- **تسألكم بأزرار:** صوت رجل ولا بنت، ويتصل إذا المهمة أخذت كم دقيقة.
- **تجهز الملفات بنفسها** داخل مجلد مشروعكم بس، بدون ما تلمس أي مشروع ثاني.
- **بياناتكم السرية تعبونها بأنفسكم** في ملف على جهازكم. المهارة ما تطلبها منكم في المحادثة، وما تقراها، وما ترفعها لأي مكان.
- **تستأذنكم قبل مكالمة التجربة**، لأنها تخصم من رصيدكم.
- **تتصل مرة وحدة بس لكل مهمة**، وبس إذا المهمة أخذت أكثر من الوقت اللي اخترتوه.

## شو تحتاجون
1. **Claude Code** على جهازكم.
2. **حساب Twilio مشحون.** الحساب التجريبي المجاني ما ينفع، لأنه يشغّل رسالة من الشركة قبل كل مكالمة، وما يسمح بجملة خاصة فيكم.
3. **رقم من Twilio يدعم المكالمات الصوتية (Voice).** من أي دولة.
4. **تفعيل الاتصال لدولتكم:** من Voice ثم Settings ثم Geo permissions، ابحثوا عن دولتكم وفعّلوها.

**التكلفة:** الرقم له اشتراك شهري بسيط، والمكالمة الوحدة بسنتات. الأسعار تختلف حسب الدولة، شيكوها في حسابكم.

## طريقة التركيب

**١. حمّلوا المهارة:**
[اضغطوا هنا لتحميل call-me.zip](https://github.com/amaniabdulrahman/claude-skills/raw/main/downloads/call-me.zip)

**٢. في تطبيق Claude:**
افتحوا صفحة Customize، ثم تبويب Skills، واضغطوا Add، وارفعوا الملف المضغوط.

**٣. أو في Claude Code مباشرة:**
فكّوا الضغط وحطوا مجلد `call-me` داخل مجلد المهارات:
- لكل مشاريعكم: `~/.claude/skills/call-me/`
- لمشروع واحد بس: `.claude/skills/call-me/` داخل مجلد المشروع

**٤. شغلوها:**
افتحوا Claude Code على المجلد اللي تشتغلون فيه، واكتبوا:
```
/call-me
```
وبعد ما تخلص، افتحوا جلسة جديدة في نفس المجلد عشان يبدأ الاتصال يشتغل.

## كيف تشتغل
تستخدم خاصية **hooks** في Claude Code:
1. أول ما ترسلون مهمة، يسجل وقت البداية.
2. لما يخلص، يحسب كم أخذت.
3. إذا أكثر من الدقايق اللي اخترتوها، يتصل عليكم مرة وحدة.

## الأمان
- ملف البيانات `.claude/call-me/twilio.env` يتحفظ على جهازكم بصلاحية قراءة لكم بس، ويتضاف تلقائياً لـ `.gitignore` عشان ما ينرفع على GitHub.
- لا تصورون ملف البيانات، ولا ترسلونه لأحد، ولا تلصقون الرمز السري (Auth Token) في أي محادثة.
- المهارة ما تغيّر أي إعداد في رقمكم على Twilio.

## نصيحة
احفظوا رقم Twilio في جهات الاتصال باسم **Claude**، عشان تعرفون منو يتصل.

## إيقاف الاتصال
احذفوا الـ hooks الاثنين من ملف `.claude/settings.local.json` في مجلد المشروع، أو اطلبوا من Claude يشيلها.

---

**English:** A Claude Code skill that phones you (a real call through Twilio) when a long task finishes. It asks two button questions (male or female voice, and after how many minutes), sets up the hooks for the current project only, and lets you fill your Twilio secrets yourself in a local file that is never read, printed or committed. It asks before a single test call. Requires an upgraded (paid) Twilio account, a Voice-capable number and Geo permissions enabled for your country. Install by copying the `call-me` folder into `~/.claude/skills/`, then run `/call-me`.

---

حفظ الحقوق أمانة. مسموح لكم تستخدمون المهارة وتشاركون رابط هالصفحة، مع ذكر المصدر.

زكاة العلم نشره.

**AMANI.AI**
