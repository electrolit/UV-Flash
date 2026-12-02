# Attribution

The channel editor, channel/band serialization, custom programming protocol and CPS test fixture are adapted from the user's existing **UV5-RM-MOD** project by Jake Garrett and its contributors, distributed under GPL-3.0. The firmware derives from [sophiel-meow/bf-5rh-firmware-open](https://github.com/sophiel-meow/bf-5rh-firmware-open). The original attribution and dependency notices remain in the supplied firmware source archive. The full GPL text is included as `LICENSE`.

Changes in this workbench include a new English tabbed interface, static GitHub Pages packaging, the Web Serial KDH bootloader implementation, pinned release validation, explicit model/OEM warnings and confirmations, session coordination, quick-message JSON files, and preservation checks for the app-data erase area.

Screen preview assets were rendered with the bitmap font data used by the firmware, supplied by `embedded-graphics` (MIT OR Apache-2.0) and the custom numeric subset. The Scope guide is an AI-generated illustration from this project's conversation. Its v5.5 key bindings remain applicable to v5.8.

Upstream project licenses apply to firmware dependencies and bundled bitmap fonts; see their manifests and license files in `firmware/source-v5.8.zip`. The source uses Rust crates from crates.io and several local crates; Cargo.lock pins the versions. The web app itself has no runtime package dependencies.
