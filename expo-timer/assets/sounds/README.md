Place your offline beep sound file here as `beep.mp3`.

Recommended: a short, non-looping beep (100–300ms). You can change
the filename or format, but then also update the require path in:

- app/index.tsx: `const BEEP = require("../assets/sounds/beep.mp3");`

Formats supported by `expo-av` include MP3, WAV, M4A, OGG (platform-dependent).

