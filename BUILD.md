# 📱 OmniPOS Elite APK Generation Guide

This guide covers building the APK file using the Command Line (CLI) without opening Android Studio.

## 🛠 Prerequisites for CLI Building

To build via script, you must have the **Android SDK Command Line Tools** installed:
1.  **JDK 17**: Ensure `java -version` returns version 17.
2.  **Android SDK**: You need the SDK installed. Set your environment variables:
    *   **Mac/Linux**: `export ANDROID_HOME=$HOME/Library/Android/sdk`
    *   **Windows**: Set System Variable `ANDROID_HOME` to `%LOCALAPPDATA%\Android\Sdk`

---

## 🚀 The Fast Method (Scripts)

### Windows
Double-click `build-apk.bat`. It will run the build and show you where the file is.

### Mac / Linux
```bash
chmod +x build-apk.sh
./build-apk.sh
```

---

## 📖 Step-by-Step Manual Commands

If you want to type the commands manually:

1.  **Prepare Web Assets**:
    ```bash
    npm run build
    ```
2.  **Sync Native Project**:
    ```bash
    npx cap sync android
    ```
3.  **Compile via Gradle**:
    *   **Linux/Mac**: `cd android && ./gradlew assembleDebug`
    *   **Windows**: `cd android && gradlew.bat assembleDebug`
4.  **Find the APK**:
    Navigate to `android/app/build/outputs/apk/debug/` to find your `app-debug.apk`.

---
*Note: If building fails, ensure your ANDROID_HOME variable is set and that you have the appropriate SDK platforms and build-tools installed via the sdkmanager.*
