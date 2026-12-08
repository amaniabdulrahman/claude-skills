#!/bin/bash
# AMANI.AI - call-me: Claude Code calls your phone (Twilio) when a long task finishes.
# Hooks:   call-me.sh start   (UserPromptSubmit)  -> remembers when the task started
#          call-me.sh stop    (Stop)              -> calls once if the task took long enough
# Manual:  call-me.sh test                        -> one test call right now (costs a little credit)
# Settings live in config.env (voice, minutes, message). Secrets live in twilio.env.

MODE="$1"
DIR="$(cd "$(dirname "$0")" && pwd)"
STATE_DIR="$DIR/state"
LOG="$DIR/call-me.log"
SECRETS="$DIR/twilio.env"
CONFIG="$DIR/config.env"

mkdir -p "$STATE_DIR"
log() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*" >> "$LOG"; }

# Read one key from a file without sourcing it and without printing it.
get_value() {
  grep -E "^$2=" "$1" 2>/dev/null | head -n1 | cut -d= -f2- | tr -d '"'"'"'\r' | sed 's/^ *//;s/ *$//'
}

VOICE="$(get_value "$CONFIG" VOICE)";          VOICE="${VOICE:-Polly.Zayd-Neural}"
LANG_CODE="$(get_value "$CONFIG" LANGUAGE)";   LANG_CODE="${LANG_CODE:-ar-AE}"
MINUTES="$(get_value "$CONFIG" MINUTES)";      MINUTES="${MINUTES:-5}"
REPEAT="$(get_value "$CONFIG" REPEAT)";        REPEAT="${REPEAT:-1}"
MESSAGE="$(get_value "$CONFIG" MESSAGE)"
MESSAGE="${MESSAGE:-أهلين، معاكم كلود. خلصت المهمة، ارجعوا على اللابتوب وشيكوا على اللي سويته.}"
case "$MINUTES" in ''|*[!0-9]*) MINUTES=5 ;; esac
MIN_SECONDS="${MIN_SECONDS:-$(( MINUTES * 60 ))}"

xml_escape() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g' -e 's/"/\&quot;/g'; }

place_call() {
  local sid token from to say twiml code
  sid="$(get_value "$SECRETS" TWILIO_ACCOUNT_SID)"
  token="$(get_value "$SECRETS" TWILIO_AUTH_TOKEN)"
  from="$(get_value "$SECRETS" TWILIO_FROM)"
  to="$(get_value "$SECRETS" MY_PHONE)"
  if [ -z "$sid" ] || [ -z "$token" ] || [ -z "$from" ] || [ -z "$to" ]; then
    log "skipped: twilio.env is incomplete"
    echo "twilio.env is incomplete"
    return 1
  fi
  say="<Say voice=\"$VOICE\" language=\"$LANG_CODE\">$(xml_escape "$MESSAGE")</Say>"
  twiml="<Response>$say"
  [ "$REPEAT" = "2" ] && twiml="$twiml<Pause length=\"1\"/>$say"
  twiml="$twiml</Response>"
  # Credentials go through stdin (-K -) so they never appear in the process list or on screen.
  code="$(printf 'user = "%s:%s"\n' "$sid" "$token" | curl -s -o /dev/null -w '%{http_code}' -K - \
    -X POST "https://api.twilio.com/2010-04-01/Accounts/$sid/Calls.json" \
    --data-urlencode "To=$to" \
    --data-urlencode "From=$from" \
    --data-urlencode "Twiml=$twiml")"
  log "call request sent, HTTP $code"
  echo "HTTP $code"
}

case "$MODE" in
  start)
    INPUT="$(cat)"
    SESSION="$(printf '%s' "$INPUT" | jq -r '.session_id // "default"' 2>/dev/null | tr -cd 'A-Za-z0-9_-')"
    SESSION="${SESSION:-default}"
    date +%s > "$STATE_DIR/$SESSION.start"
    rm -f "$STATE_DIR/$SESSION.called"
    ;;
  stop)
    INPUT="$(cat)"
    SESSION="$(printf '%s' "$INPUT" | jq -r '.session_id // "default"' 2>/dev/null | tr -cd 'A-Za-z0-9_-')"
    SESSION="${SESSION:-default}"
    [ "$(printf '%s' "$INPUT" | jq -r '.stop_hook_active // false' 2>/dev/null)" = "true" ] && exit 0
    START_FILE="$STATE_DIR/$SESSION.start"
    CALLED_FILE="$STATE_DIR/$SESSION.called"
    [ -f "$START_FILE" ] || exit 0
    [ -f "$CALLED_FILE" ] && exit 0
    elapsed=$(( $(date +%s) - $(cat "$START_FILE") ))
    [ "$elapsed" -lt "$MIN_SECONDS" ] && exit 0
    touch "$CALLED_FILE"
    log "task took ${elapsed}s, calling"
    ( place_call ) >/dev/null 2>&1 &
    disown
    ;;
  test)
    place_call
    ;;
esac
exit 0
