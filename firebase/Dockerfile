FROM node:20

# Optional build-arg to control whether we install a JVM. Default=true.
ARG INSTALL_JAVA=true

# Install prerequisites and (optionally) a headless JRE so the Pub/Sub emulator can run.
RUN apt-get update \
  && apt-get install -y ca-certificates curl gnupg2 bash socat --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# When INSTALL_JAVA=true, attempt to install a Temurin (Eclipse Adoptium) JRE 21
RUN if [ "$INSTALL_JAVA" = "true" ]; then \
    echo "Installing Temurin JRE 21..."; \
    curl -fsSL https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor | tee /usr/share/keyrings/adoptium.gpg > /dev/null; \
    echo 'deb [signed-by=/usr/share/keyrings/adoptium.gpg] https://packages.adoptium.net/artifactory/deb stable main' | tee /etc/apt/sources.list.d/adoptium.list; \
    apt-get update && apt-get install -y temurin-21-jre-headless --no-install-recommends; \
  fi

# If we did NOT install a real Java runtime (e.g. in restricted networks), create a small
# shim that responds to `java -version` with a compatible version string. This avoids
# firebase-tools failing its Java check when Pub/Sub is not required. If you need Pub/Sub
# emulator, set INSTALL_JAVA=true in your environment to install a real JRE.
RUN if [ "$INSTALL_JAVA" != "true" ]; then \
    printf '%s\n' '#!/bin/sh' 'echo "openjdk version \"21.0.0\" 2024-09-17"' 'echo "OpenJDK Runtime Environment (build 21.0.0+0)"' 'echo "OpenJDK 64-Bit Server VM (build 21.0.0+0, mixed mode)"' 'exit 0' > /usr/local/bin/java && chmod +x /usr/local/bin/java; \
  fi

# Install firebase-tools globally
RUN npm install -g firebase-tools@latest

WORKDIR /workspace

# Add a small startup helper that assembles emulator flags based on env vars
RUN cat > /usr/local/bin/start-emulators.sh <<'SH'
#!/bin/sh
set -e
# Default to auth only to avoid large runtime downloads in restricted networks
EMUS="--only auth"
if [ "${FIREBASE_INCLUDE_FIRESTORE:-false}" = "true" ]; then
  EMUS="--only firestore,auth"
fi
if [ "${FIREBASE_INCLUDE_STORAGE:-false}" = "true" ]; then
  # append storage if not already present
  case "$EMUS" in
    *storage*) ;;
    *) EMUS="$EMUS,storage";;
  esac
fi
if [ "${FIREBASE_INCLUDE_PUBSUB:-false}" = "true" ]; then
  case "$EMUS" in
    *pubsub*) ;;
    *) EMUS="$EMUS,pubsub";;
  esac
fi
echo "Starting firebase emulators with flags: $EMUS"
exec firebase emulators:start $EMUS --project "${FIREBASE_PROJECT_ID:-think-feel-play}" --import=/workspace/.emulator-data --export-on-exit
SH
RUN sed -i 's/\r$//' /usr/local/bin/start-emulators.sh
RUN chmod +x /usr/local/bin/start-emulators.sh

