#!/bin/bash
set -e

EMULATOR_CMD=(firebase emulators:start --only firestore,auth,storage,pubsub --project "${FIREBASE_PROJECT_ID:-think-feel-play}" --import=/workspace/.emulator-data --export-on-exit)

# Start emulators in background and capture PID
echo "Starting Firebase emulators: ${EMULATOR_CMD[*]}"
"${EMULATOR_CMD[@]}" &
EMULATOR_PID=$!

# Wait for emulator UI to be available on localhost:4000 (up to 60s)
echo "Waiting for emulator UI on 127.0.0.1:4000..."
RETRIES=60
SLEEP=1
while [ $RETRIES -gt 0 ]; do
  if curl -sSf --max-time 1 http://127.0.0.1:4000/ >/dev/null 2>&1; then
    echo "Emulator UI is up on 127.0.0.1:4000"
    break
  fi
  if ! kill -0 $EMULATOR_PID >/dev/null 2>&1; then
    echo "Emulator process exited unexpectedly, aborting"
    wait $EMULATOR_PID || true
    exit 1
  fi
  sleep $SLEEP
  RETRIES=$((RETRIES-1))
done

if [ $RETRIES -le 0 ]; then
  echo "Timed out waiting for emulator UI"
  # Let the emulator continue; still attempt to start proxy
fi

# Start socat proxy to expose UI on container 0.0.0.0:4000 -> emulator localhost:4000
if command -v socat >/dev/null 2>&1; then
  echo "Starting socat proxy 0.0.0.0:4000 -> 127.0.0.1:4000"
  nohup socat TCP-LISTEN:4000,reuseaddr,fork TCP:127.0.0.1:4000 >/dev/null 2>&1 &
else
  echo "socat not installed; UI proxy will not run"
fi

# Wait for emulator process to exit and forward exit code
wait $EMULATOR_PID
EXIT_CODE=$?
echo "Firebase emulators exited with code $EXIT_CODE"
exit $EXIT_CODE
