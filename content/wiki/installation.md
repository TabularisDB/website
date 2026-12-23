---
category: 'Getting Started'
title: 'Installation'
order: 1.5
excerpt: 'Install Tabularis on macOS, Windows or Linux, or self-host it and use it from a browser.'
---

Tabularis runs in two ways:

- **Desktop app** for macOS, Windows and Linux, built with Tauri. There are no servers, no sign-ups, and no internet connection required to run it.
- **Tabularis Web**, used from any browser and self-hosted with Docker, Helm or `tabularis web`. See [Tabularis Web (self-hosted)](#tabularis-web-self-hosted) below.

## System Requirements

| Platform    | Minimum       | Notes                                       |
| :---------- | :------------ | :------------------------------------------ |
| **macOS**   | 10.15+        | Separate builds for Apple Silicon (`aarch64`) and Intel (`x64`) |
| **Windows** | 10 / 11       | WebView2 required (pre-installed with Edge) |
| **Linux**   | Ubuntu 22.04+ | x86_64 only. Requires `webkit2gtk-4.1` and `libsecret-1` |
| **Web**     | A current browser | Served by the container image (`linux/amd64`, `linux/arm64`) or by `tabularis web` on a desktop install |

## Install scripts

For a scripted desktop install, review [install.sh](https://github.com/TabularisDB/tabularis/blob/main/scripts/install.sh) for macOS or Linux, or [install.ps1](https://github.com/TabularisDB/tabularis/blob/main/scripts/install.ps1) for Windows x64. The macOS script installs the app bundle in the system or user Applications folder. On Linux x86_64 the script selects a native package when possible or falls back to AppImage. The PowerShell script runs the installer for the current user.

## macOS

### Homebrew (recommended)

```bash
brew install --cask tabularis
```

To follow the [nightly channel](/wiki/updates#release-channels) instead, install the `tabularis@nightly` cask:

```bash
brew install --cask tabularis@nightly
```

[![Homebrew](https://img.shields.io/badge/Homebrew-Repository-orange?logo=homebrew)](https://github.com/debba/homebrew-tabularis)

### Direct download

Download the `.dmg` for your Mac (`aarch64` for Apple Silicon, `x64` for Intel) from [GitHub Releases](https://github.com/TabularisDB/tabularis/releases), open it, drag **tabularis** to your Applications folder, then launch it.

As of **v0.13.1**, macOS builds are code-signed with a Developer ID certificate and notarized by Apple, so the `.dmg` opens with the normal "downloaded from the internet" confirmation — no "unidentified developer" warning and no manual workaround.

If you are running an **older, unsigned build** and macOS blocks it with a "cannot be opened" warning (Gatekeeper quarantine), run:

```bash
xattr -c /Applications/tabularis.app
```

> If you are **upgrading** and Tabularis was already in the Accessibility list in Privacy & Security, remove the old entry before granting access to the new version.

## Windows

### winget (recommended)

```powershell
winget install Debba.Tabularis
```

### Direct download

Download `tabularis_x.x.x_x64-setup.exe` (or the `.msi` installer) from [GitHub Releases](https://github.com/TabularisDB/tabularis/releases) and run it. Follow the on-screen instructions.

For stable installers from v0.36.0, open **Properties → Digital Signatures** on the downloaded file to verify the **SIGNPATH FOUNDATION** publisher. See the [code signing policy](/privacy-policy#code-signing-policy).

WebView2 is required — it ships pre-installed with Microsoft Edge and is present on all up-to-date Windows 10/11 machines.

## Linux

### System libraries

Before installing, make sure the required system libraries are present. The `.deb` package declares them as dependencies, so this step only matters for the AppImage or a manual install.

#### Debian / Ubuntu

```bash
sudo apt install libwebkit2gtk-4.1-0 libsecret-1-0
```

#### Arch Linux

```bash
sudo pacman -S webkit2gtk libsecret
```

#### Fedora

```bash
sudo dnf install webkit2gtk4.1-devel libsecret-devel
```

### Snap (recommended for Ubuntu / Debian)

```bash
sudo snap install tabularis
sudo snap connect tabularis:password-manager-service
```

The second command grants access to the system keychain and is not automatically connected. Restart Tabularis after granting it. Since v0.24.0, the package also declares the `network-status` plug needed by WebKit's portal requests and uses the GNOME platform's matching WebKit library and helper processes, fixing editors stuck at “Loading…”.

[![Snap Store](https://img.shields.io/badge/snap-tabularis-blue?logo=snapcraft)](https://snapcraft.io/tabularis)

### Flatpak

```bash
flatpak remote-add --if-not-exists flatpark https://dl.flatpark.org/flatpark.flatpakrepo
flatpak install flatpark dev.tabularis.Tabularis
```

[![flatpak (Flatpark)](https://img.shields.io/badge/flatpak-tabularis-4A90D9?logo=flatpak&logoColor=white)](https://flatpark.org/apps/dev.tabularis.Tabularis/)

### AppImage

Download the `.AppImage` from [GitHub Releases](https://github.com/TabularisDB/tabularis/releases), make it executable and run it:

```bash
chmod +x tabularis_*.AppImage
./tabularis_*.AppImage
```

### .deb (Debian / Ubuntu)

```bash
sudo dpkg -i tabularis_*.deb
```

### .rpm (Fedora / RHEL)

```bash
sudo rpm -i tabularis_*.rpm
```

### Arch Linux (AUR)

```bash
yay -S tabularis-bin
```

[![AUR](https://img.shields.io/badge/AUR-tabularis--bin-1793D1?logo=archlinux&logoColor=white)](https://aur.archlinux.org/packages/tabularis-bin)

Since v0.26.0 the [nightly channel](/wiki/updates#release-channels) is on the AUR too, as `tabularis-nightly-bin`:

```bash
yay -S tabularis-nightly-bin
```

## Tabularis Web (self-hosted)

Since v0.30.0 the same interface also runs in a browser. Start it from an installed Tabularis with `tabularis web`, or run the official container image:

```bash
docker run -d --name tabularis -p 127.0.0.1:8080:8080 -v tabularis-data:/data ghcr.io/tabularisdb/tabularis
docker logs tabularis   # prints the generated login password
```

Then open `http://localhost:8080`.

See [Tabularis Web](/wiki/web-mode) for how it works and [Docker & Helm](/wiki/docker-helm) for Docker Compose, Helm and configuration.

## Updates

Tabularis checks for new releases against the GitHub Releases API two seconds after startup (if `autoCheckUpdatesOnStartup` is enabled, which is the default). On the stable channel the result is cached for 12 hours, so not every launch contacts GitHub. When an update is available, a notification appears in the UI with the option to download and install it automatically.

To disable update checks, turn off **Check for updates on startup** in **Settings → Info**, or set `autoCheckUpdatesOnStartup: false` in your `config.json`. See [Configuration](/wiki/configuration) for the full reference.

## Build from source

**Requirements:**

- **Rust** (edition 2021 — install via [rustup](https://rustup.rs))
- **Node.js** (LTS recommended) with `npm`
- **Tauri CLI v2** (installed automatically as a local dev dependency)

### 1. Clone the repository

```bash
git clone https://github.com/TabularisDB/tabularis.git
cd tabularis
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Run it

For a development build with hot-reload:

```bash
npm run tauri dev
```

To produce a release binary:

```bash
npm run tauri build
```

The compiled binary and installer packages are written to `src-tauri/target/release/bundle/`.
