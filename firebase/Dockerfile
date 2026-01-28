FROM node:20

# Install prerequisites
RUN apt-get update \
  && apt-get install -y ca-certificates curl bash socat --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# Download and install Temurin JDK 21 (Adoptium API returns a gzip tarball)
ENV TEMURIN_URL="https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse?project=jdk"
RUN curl -fL "$TEMURIN_URL" -o /tmp/temurin.tar.gz \
  && mkdir -p /opt/java \
  && tar -xzf /tmp/temurin.tar.gz -C /opt/java --strip-components=1 \
  && rm /tmp/temurin.tar.gz

# Make Java available
ENV JAVA_HOME=/opt/java
ENV PATH="$JAVA_HOME/bin:$PATH"

# Verify Java
RUN java -version

# Install firebase-tools globally
RUN npm install -g firebase-tools@latest

WORKDIR /workspace

