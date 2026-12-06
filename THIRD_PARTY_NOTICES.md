# Third-party moderation data

The project license and copyright of leo-0229 do not replace third-party licenses.

## Korcen literal term data

- Discovery: https://github.com/Tanat05/korean-profanity-resources
- Source: https://github.com/Tanat05/korcen/blob/eecd9763dbdccce3dc96ddb578ef0b6396058fa9/korcen/korcen.py
- Copyright (c) 2026 Tanat
- License: MIT; full text in [third_party/korcen-LICENSE.txt](third_party/korcen-LICENSE.txt); the deployed site also includes public/licenses/korcen-MIT.txt.
- Adapted file: third_party/quarantine/korcen-terms.ts
- Status: HELD, NOT APPLIED since 2026-12-06. Not imported by the app or deployed with any Edge Function, pending the owner's confirmation of terms of use. See third_party/quarantine/README.md.

The adaptation selects literal Korean general, minor, sexual, belittling, racial and parental abuse terms and selected literal English terms. It removes duplicates, identity-only labels, single-character markers and mixed-script patterns. No upstream Python code is executed or shipped. Matching and review policy are implemented separately for this application. Other datasets linked from the discovery repository have separate licenses; its unlicensed slang.csv and LoL list are not redistributed.

## Held common terms

- File: third_party/quarantine/held-common-terms.ts (36 terms, not applied)
- These were hand-written school rules that also appear in the unlicensed `리그오브레전드_필터링리스트_2020.txt` of Tanat05/korean-profanity-resources. They are held until its owner confirms the source and terms of use.
