# UV Flash — Radio Workbench

An English, buildless browser workbench for the **UV-5RH / 5RHNRFB-YP07** custom firmware. Prepared for GitHub Pages, including project sites served under a repository subpath. No external CDNs, backend, account, telemetry or package install are required.

## Important firmware warning

**There is no full OEM firmware dump available for this supported variant and no supported return to factory firmware.** Channel, setting or app-data backups are not full firmware dumps and cannot undo firmware replacement. Red warnings explain this in Getting started and again before flashing, together with the supported-model limit and at-your-own-risk acknowledgement. Other custom firmware can be installed later only if it supports the exact hardware. A bootloader acknowledgement does not identify that hardware. The user must independently verify the factory hardware/version label.

## Included

- **Firmware:** bundled Light and Dark Home v5.8 BF files and pinned SHA-256; downloaded and verified in full before connecting. Light and Dark v5.8 support YP07. Compact Light/Dark selectors share one expandable Firmware and Complete pack panel, with actual bitmap screen previews.
- **Channels:** retained channel/band editor, UK/London and Clark County example lists, CSV and binary import/export, channel dialog, RX/TX tones, bandwidth, power and scan membership. Reads the radio before proposing changes, downloads a channel backup before writing, rewrites complete touched sectors, verifies by reading back, and ends the session with a radio restart.
- **Quick messages:** ten 50-character uppercase ASCII messages, JSON import/export, radio read/write, backup of the complete affected app-data area. Restores adjacent data within the protocol's writable 5120 bytes. Refuses to erase if the final 3072 bytes of the erased area are nonblank and cannot be restored by this protocol.
- **Getting started:** connection modes, limitations, recovery notes and English Scope button guide.
- **Appearance:** Light/Dark page appearance independent of the firmware theme.

## Hardware-test status

The bundled Light and Dark firmware targets 5RHNRFB-YP07. Firmware files are checked against pinned SHA-256 hashes before transfer. Browser app, channel and message write paths have automated protocol tests; keep the known-good firmware and backups available for recovery.

There is no reliable automatic model-identification command in the current protocol. The website explicitly states this and requires manual model confirmation. Do not replace that notice with a green “hardware verified” claim based only on a USB ID or handshake.

## Local preview

On Windows, double-click **Start-Workbench.cmd**. It serves the folder on loopback and opens your default browser. Keep the console window open while using the workbench.

From this directory:

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765` in desktop Chrome or Edge. Use localhost or HTTPS; do not double-click `index.html` as a file URL, because the module and release loading paths require an HTTP origin.

Node 20+ (Node 24 recommended) is needed only for the tests:

```sh
npm test
```

## Publish on GitHub Pages

1. Put **the contents of this folder at the root of a GitHub repository**. Include `.github/`, `.nojekyll`, `LICENSE`, assets, the BF file and its corresponding source archive.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
3. Push to `main` or run **Test and publish GitHub Pages** from Actions. The workflow runs the tests before deploying.
4. Use the HTTPS Pages URL, normally `https://OWNER.github.io/REPOSITORY/`.

Alternatively, publish the root of `main` via “Deploy from a branch”; this works without a build step, but does not enforce the test-before-deploy workflow.

GitHub documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Nothing has been uploaded or published automatically as part of this delivery.

## Returning to a channel list

Use **Choose another list** to return to the list picker, then **Previous list** / **Next list** to restore earlier lists. Channel edits, band membership, search and radio snapshots are kept in memory for up to eight history entries; this is session history, not a disk backup. Save important edits before closing or reloading the page.

## Identifying the radio and entering boot mode

With the original factory firmware, hold keypad **8** while powering on to see the version screen. The tested radio displays `5RHNRFB-YP07`, `VER:V0.13`, `Factory`. Match the hardware code exactly; if custom firmware removed this screen, use a pre-flash photo. The hardware checkbox stays disabled until the compatibility disclosure is opened. This records acknowledgement only; it is not automatic hardware detection.

To enter **boot mode**, power off, hold **both small side buttons beside PTT** (upper and lower; not PTT), then power on while holding them. The display must remain black; release the buttons and connect the cable. This is different from the keypad-8 identification check.

## Adding tabs and firmware

`index.html` contains the panels. `js/main.js` owns navigation, appearance, the radio-session lock and firmware controls. `js/channels.js` contains the channel/message editor and custom CPS protocol; `js/protocol.js` contains the KDH bootloader transport. `css/app.css` is the workbench theme. New tab names must be added to `showTab()`'s allowlist.

Curated firmware is listed in `firmware/manifest.json`. Add a binary only after checking its exact hardware target, size, package header, application vectors and a real hardware test. Set the full BF-file SHA-256 and payload size. Update the corresponding source archive and release notes too. Clearly disclose hardware-test status for each build. Light and Dark firmware have been tested on YP07; the earlier four-app updater was owner-tested; the complete first-install flow is simulated-test verified and awaits a physical first-install test.

The selected file is held in browser memory before flashing; the transfer itself makes no network requests. Network loss after preparation therefore does not interrupt the serial transfer. Power loss, USB disconnection, computer sleep or closing the browser can still interrupt it. The flasher requires a final radio acknowledgement and never reports an unacknowledged END as successful. No read-back command is available in the bootloader protocol used here; packet acknowledgement is not an independent full-flash read-back verification.

## Source and licensing

GPL-3.0-only. The reused channel editor and firmware are derived from UV5-RM-MOD / bf-5rh-firmware-open. See [THIRD_PARTY.md](THIRD_PARTY.md) and [LICENSE](LICENSE). `firmware/source-v5.8.zip` supplies the corresponding modified firmware source, Cargo manifests/locks, local crates, linker configuration and BF packaging utilities.

Channel presets are historical examples, not verified frequency recommendations or transmission permissions. Check allocations and permissions for your location.

## Cable drivers

Getting started and the connection section include Device Manager troubleshooting and official WCH CH340/CH341, Silicon Labs CP210x and Prolific PL2303 support links. The driver must match the cable chip and operating system, not the radio name. No driver installation is needed if the existing COM connection works. The page does not install drivers itself.

## Complete installation packs (v8)

Each theme now contains all ten apps in the canonical Home v5.8 slots plus the mountains boot image. First installations require two steps: main firmware in boot mode, then **Complete pack** in normal mode. The second step replaces the old four-app updater and works with OEM/empty/partial app layouts; it does not require pre-existing matching app names.

The installer downloads and verifies the complete pack before connection. It backs up all ten 32 KiB slots, the old boot image and protected user data before the first erase. It replaces each nonmatching slot and verifies all 32 KiB, including erased unused tails. The separate tenth-slot address is respected; app-private data in the intervening gap is preserved. The mountains image is installed and read back. Channels, settings, calibration, FM memories and app-private/message data are checked unchanged. There is no blanket flash erase.

Repeating an interrupted complete installation skips fully matching slots and repairs incomplete ones. Keep the downloaded JSON backup: it is not a full OEM firmware dump. Main BF binaries remain unchanged. Scope now has native Light/Dark bitmap palettes. The complete first-install flow has 43 automated tests in total, including simulated OEM and interrupted installations; a physical fresh-OEM installation has not yet been performed.

## FM Radio Dark v1.0

Both app packs include the FM app in the matching palette. Five favourites use existing FM memories 1–5. The full 30-slot library is preserved. Short 1–5 recalls; hold 1–5 for 800 ms to save; arrow taps tune in 0.1 MHz steps; arrow holds seek; MENU opens the library, held MENU opens Save; VFO/MR enables direct frequency entry (0875–1080). Hold MENU in the library saves the current frequency into the selected slot. EXIT backs out, cancels seeking/input, or closes FM.

The new FM app has seven host tests and an actual-code 160×128 preview. Physical FM testing is still needed. The main firmware binary is unchanged.

## App connection lifecycle (v6.3)

The initial Connect action opens a short check session and then ends it, restarting the radio normally. The plan and verified binaries stay in the browser. After write confirmation, the installer reopens the selected port, performs a new handshake, revalidates the installed app slots and completes backup/write/read-back in one continuous session. No live CPS session waits on human input: its firmware idle timeout is 2 seconds.

## Premium responsive layout (v7)

Dark workshop presentation with a separate optimized WebP radio photo and real HTML controls. The default firmware selection is Dark. Page appearance (sun/moon button) remains independent of firmware selection and retains the saved preference. Selecting a different firmware theme clears any prepared file, closes a checked session and collapses the workflow before updating the selected release and matching pack.

The same page adapts to desktop, tablet and phone. On narrow screens the two compact theme selectors stay side by side, action buttons use a full-width second row, and library forms and message shortcuts stack vertically. USB actions depend on Web Serial availability and a secure context; unsupported browsers get an explicit browse/edit-only notice with desktop installation instructions. No phone USB flashing support is assumed.

The photograph is `assets/radio-workshop-realistic.webp` (about 122 KB); the visible radio is decorative. Actual firmware screenshots are separate bitmap assets. The background does not identify a connected radio. The fixed 2-second CPS idle-session correction from v6.3 is retained. Radio firmware and app binaries are unchanged by this design update.

## FM Light and realistic background (v7.1)

Both app packs contain Spectrum, Scope, Band Sweep and FM Radio. FM Light uses the same implementation as FM Dark with only seven palette constants changed. The previously working Dark app binary is retained without modification. FM Light has seven host tests and a checked 5,672/8,192-byte arena footprint. Its first physical-radio test remains to be performed.

The approved hardware-accurate radio photo replaces the earlier background. Home Scope controls is expanded by default in Getting started. The guide's top subtitle and lower-right footnote no longer contain old version labels. New asset URLs avoid displaying the previous cached image. Main firmware files and the session-timeout correction are unchanged.
