# Complete Home v5.8 installation — Light or Dark

Supported hardware: 5RHNRFB-YP07 ONLY. Verify the factory screen by holding
keypad 8 while switching on, before replacing OEM firmware.

There are TWO installation steps, using the web workbench:

1. Firmware: choose Light or Dark; switch off, hold both small side buttons beside
   PTT (not PTT itself), switch on. Screen stays black. Connect and install
   Home v5.8 firmware in boot mode.
2. Complete pack: restart normally onto the main screen. In the same theme's
   Complete pack panel, connect and install. This is ONE normal-mode transfer
   for all TEN apps and the mountains boot image; no further boot-mode flash.

Both steps are required for a first installation. A channel backup alone is
not a full setup. The complete installer does not depend on old installed apps.

The complete pack replaces all ten canonical 32 KiB app slots, removing old
apps/duplicates inside those slots and clearing unused slot tails. It reads
back every slot and the boot image. It preserves channels, settings, FM
favourites, calibration and app-private/message data, checking these regions
before and after. No blanket erase of the external flash is performed.

A JSON backup of old app slots, old boot image and current user data is
downloaded BEFORE erasing. Keep it. It is NOT a full OEM firmware dump and
cannot restore the original OEM firmware. No OEM restoration image is supplied.
Only install later custom firmware compatible with this exact hardware.

If interrupted, restart normally and repeat the complete-pack step. Fully
matching slots are skipped; incomplete slots are replaced. Do not disconnect,
close the page or let the computer sleep during either transfer.

If Boot display was previously disabled, enable it in Settings to see the
mountains image and the main firmware's existing CRT/glitch animation.

Contents: main BF firmware, ten OVL1 apps, mountains RGB565 image/preview,
hash manifest, SHA256SUMS, corresponding source and GPL license.
Use the workbench installer; these files are not a single combined BF image.

Validation: automated simulated fresh/OEM, partial-layout, interrupted-write,
read-back failure and user-data preservation tests. This complete first-install
flow still requires a physical first-time radio test. Main v5.8 Light/Dark
were previously used on the owner's YP07; this is not a claim of fresh-OEM testing.
