# Workbench v6 validation — 1 December 2026

33 Node tests passed (0 failures): firmware Light/Dark hash and vector checks, complete simulated 60-packet updates, protocol CRC/ACK handling, channel record round-trips and sector preservation, message-area preservation, list history, and six app-package/install tests.

App tests cover both packs; wrong hashes/names/ABI; unique installed-slot matching; all-target backup before any erase; complete write/read-back; full byte preservation outside the selected app slots; failed backup; changed app headers; and read-back corruption aborting before later slots are erased.

Browser checks performed locally:
- Light/Dark card accordions open below the corresponding action and collapse on second click; opening Apps closes Firmware.
- Dark download completes with SHA-256 verified and enables Connect.
- Compatibility checkbox stays disabled until hardware instructions are opened.
- App panel shows normal-mode instructions and leaves writing disabled until connection checks pass.
- Channels & Messages navigation, UK collection load, message shortcuts and expandable driver help.
- Actual bitmap screen previews load; no browser console errors observed.
- 390 px viewport: firmware cards and expanded firmware panel fit without horizontal document overflow; viewport override reset afterwards.

Light and Dark v5.8 firmware have been tested on YP07. The new browser Apps installer has not yet been used for a physical write. Browser checks did not open a serial port or write anything to the radio. Main firmware and app binaries were not changed during the layout update.

## FM Dark and copy update — 2 December 2026

Dark now contains four app updates; Light remains three. The four-app backup/write/read-back path passes simulation tests, including no changes to any other flash bytes. FM has seven host tests covering favourites, timed holds, persistence, failed save/read-back, all 30 memories, direct input, seeking/audio and rendering bounds. New FM has not yet been tested on the physical radio. Third-person owner-report wording has been removed from the user interface.

## App idle-session correction — 2 December 2026

The web installer previously left the CPS session idle while waiting for confirmation. Firmware resets after 2 seconds of UART inactivity. The check session is now explicitly ended; the write uses a fresh session after confirmation, with a second installed-slot validation before any erase. Two new tests cover a 32-second review pause and closing a failed session. All 33 Node tests pass. No radio or firmware was written during this correction; physical browser verification remains pending.

## Premium desktop / phone design — 2 December 2026

- 33 automated protocol/data tests still pass. No radio writes were performed for this update.
- Browser checks: compact theme selectors update the shared app-pack list and action labels; selecting a different theme invalidates the previously prepared firmware file; Light download passed SHA-256; only one workflow opens; Apps instructions still show the correct four Dark / three Light apps.
- Phone layout checked at 320 and 390 CSS pixels: no horizontal document overflow in the firmware overview, expanded Apps panel, channel library and message view. Add-channel dialog fits at 320 px with its own vertical scrolling.
- Page Light/Dark appearance switches independently of firmware selection. Viewport override reset after QA. No app console errors observed.
- The background is a separate optimized asset. All buttons, labels, warnings and screen previews remain real DOM content. Main firmware, app binaries and normal-mode session logic match v6.3.

## FM Light / guide / background — 2 December 2026

Both packs verify four app names and SHA-256 checksums. The existing 33 web tests pass with the four-app Light and Dark plans, read-back checks and idle-timeout regression test. FM passes the same seven host tests in each palette. Source outside the seven palette constants is byte-identical to the original FM Dark implementation. FM Light arena: 5,672/8,192 bytes. The installed Dark package remains byte-identical. No physical radio was written during this update.

Getting started Scope controls opens expanded. The guide image has been visually checked: old top/bottom version labels are removed, and control instructions retained. The approved realistic background is now referenced through a new asset URL.

Live browser QA was not repeated for v7.1 because the browser tool was unavailable. DOM, asset paths, default-expanded Scope guide, palette-only source comparison, both FM host suites and all web protocol tests were verified locally.


## Complete packs, 2 December 2026

43 Node tests pass. Both ten-app manifests pass SHA-256, segment CRC32, ABI and arena checks. Fresh simulated OEM data, shuffled/partial apps, repeats, interrupted writes, bad read-back and long confirmation pauses are covered. Full slot tails, boot logo and protected user data are verified. Physical first-time OEM installation remains untested. Main BF files unchanged.
