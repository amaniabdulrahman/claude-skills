---
name: call-me
description: من AMANI.AI. يخلي Claude Code يتصل على تلفونك لما يخلص مهمة طويلة، عن طريق Twilio. يسألك بأزرار، ويجهز الملفات، وأنت تعبي بياناتك السرية بنفسك.
---

# كلود يتصل فيك — AMANI.AI

Set up Claude Code so it places a real phone call (Twilio) when a task that took a while finishes. One call per task, only for long tasks, in the current project folder only.

Talk to the user in their own language and dialect (Gulf Arabic if they write in Gulf Arabic). Keep each message short. Every English term on its own line when writing Arabic.

## Safety rules (never break these)

- Never ask the user to paste their Account SID, Auth Token or phone number into the chat. They type them into the secrets file themselves.
- Never read, print, `cat`, `grep` or show `twilio.env`. The script reads it; you do not.
- Never commit secrets: add the folder's secrets and log to `.gitignore`.
- Never change any setting of the user's Twilio number (its voice webhook may be used by another assistant).
- Ask permission before installing anything.
- Ask permission before every real call, because each call costs credit.

## Step 1 — Check what is needed

Check silently that `curl` and `jq` exist (`command -v`). If `jq` is missing, ask before installing it (`brew install jq` on Mac).

Then tell the user, in two or three short lines, what they need before this works:

1. A Twilio account that is **upgraded (paid)**. A free trial account plays a Twilio trial message before every call, asks you to press a key, can only call verified numbers, and does not allow a custom message.
2. A Twilio phone number with **Voice** capability (Console → Phone Numbers → Buy a number). It does not have to be from their country.
3. Calling permission to their country: Console → Voice → Settings → **Geo permissions** → tick their country → Save.

Ask with buttons whether they have all three. If not, guide them one step at a time and wait.

## Step 2 — Two questions, with buttons

Use the AskUserQuestion tool (one call, both questions):

1. **صوت المكالمة؟**
   - صوت رجل خليجي → `Polly.Zayd-Neural`, `ar-AE`
   - صوت بنت خليجي → `Polly.Hala-Neural`, `ar-AE`
2. **يتصل إذا المهمة أخذت أكثر من؟**
   - ٢ دقايق → `2`
   - ٥ دقايق (Recommended) → `5`
   - ١٠ دقايق → `10`

If the user writes in another language, offer matching Twilio voices for that language instead (for example English: `Polly.Matthew-Neural` / `Polly.Joanna-Neural`, `en-US`) and translate the default message.

Do not ask about the message. Use the default below. Tell them in one line they can ask you to change it any time.

Default message (gender-neutral, said once):
`أهلين، معاكم كلود. خلصت المهمة، ارجعوا على اللابتوب وشيكوا على اللي سويته.`

## Step 3 — Create the files (current project only)

Create folder `.claude/call-me/` in the current project and:

1. Copy `scripts/call-me.sh` from this skill to `.claude/call-me/call-me.sh` and `chmod +x` it.
2. Write `.claude/call-me/config.env`:
   ```
   VOICE=<from question 1>
   LANGUAGE=<language code>
   MINUTES=<from question 2>
   REPEAT=1
   MESSAGE=<message>
   ```
3. Create `.claude/call-me/twilio.env` as an **empty template** and `chmod 600` it:
   ```
   # اكتب بياناتك بعد علامة = مباشرة، بدون مسافات وبدون علامات تنصيص
   # الأرقام بالصيغة الدولية، مثل +971500000000
   TWILIO_ACCOUNT_SID=
   TWILIO_AUTH_TOKEN=
   TWILIO_FROM=
   MY_PHONE=
   ```
4. Merge these hooks into `.claude/settings.local.json` with `jq`. Keep everything already in that file; if the same command is already there, do not add it twice:
   ```json
   {
     "hooks": {
       "UserPromptSubmit": [
         { "hooks": [ { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/call-me/call-me.sh start" } ] }
       ],
       "Stop": [
         { "hooks": [ { "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/call-me/call-me.sh stop" } ] }
       ]
     }
   }
   ```
5. Add to `.gitignore` (create it if missing): `.claude/call-me/twilio.env`, `.claude/call-me/call-me.log`, `.claude/call-me/state/`.

## Step 4 — The user fills the secrets file

Open the file for them on Mac with `open -e .claude/call-me/twilio.env` (TextEdit). On other systems tell them the path.

Explain where each line comes from, briefly:

- `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`: Twilio Console home page, **Account Info**. Use the copy button. Do not click the eye icon while screen-recording.
- `TWILIO_FROM`: their Twilio number, international format.
- `MY_PHONE`: their own mobile, international format with country code (for example +9715XXXXXXXX: drop the leading 0).

Tell them: save (⌘ + S on Mac), close the file, and never screenshot or share it. Then wait until they say they finished.

## Step 5 — One test call (with permission)

Ask with buttons: «أسوي مكالمة تجريبية وحدة الحين؟ تخصم من رصيدك شي بسيط.» Only on yes, run:

```
.claude/call-me/call-me.sh test
```

Read only the printed `HTTP` code, never the secrets:

- `HTTP 201` → the call is on its way. Tell them to answer.
- `twilio.env is incomplete` → one of the four lines is empty or the file was not saved.
- `HTTP 401` → Account SID or Auth Token is wrong.
- `HTTP 400` → usually a number in the wrong format, the country not enabled in Geo permissions, or a trial account calling an unverified number.
- Rings but plays a trial message first → account is still trial; upgrade it.

## Step 6 — Finish

Tell the user, short:

- It works in this project folder only. To use it in another folder, run this skill there.
- **Open a new Claude Code session in this folder** so the hooks start working.
- It calls once per task, only if the task took longer than the minutes they chose.
- Tip: save the Twilio number in their contacts as «كلود» so the name shows when it rings.
- To change the voice, minutes or message later, they just ask you; you edit `config.env`.
- To stop the calls: remove the two hooks from `.claude/settings.local.json`.
