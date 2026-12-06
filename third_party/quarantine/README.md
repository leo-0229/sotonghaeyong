# 보류 중인 검토 단어 목록 (적용 안 됨)

이 폴더의 파일은 **앱 어디에서도 불러오지 않습니다.** Edge Function 배포에도, 정적 사이트 빌드에도 포함되지 않습니다.

| 파일 | 내용 | 원래 위치 |
|---|---|---|
| `korcen-terms.ts` | Tanat05/korcen에서 고른 단어 718개 (MIT, 리비전 `eecd976`) | `supabase/functions/_shared/korcen-terms.ts` |
| `held-common-terms.ts` | `content-rules.ts`에 직접 적었던 단어 중 korcen에는 없고 korean-profanity-resources의 LoL 필터링 목록에 있는 36개 | `supabase/functions/_shared/content-rules.ts` |

## 보류한 이유

- 2026-12-06 운영자 결정으로 Tanat05/korean-profanity-resources와 관련된 단어를 모두 쓰지 않기로 했습니다.
- korean-profanity-resources에는 라이선스가 없고, 저장소에 들어 있는 `slang.csv`와 `리그오브레전드_필터링리스트_2020.txt`는 README에 출처와 이용 조건이 "확인 필요"로 적혀 있습니다.
- 확인 결과: korcen 단어 718개는 모두 korcen 원본에 있고, korcen은 해당 리비전에서 MIT입니다. 36개는 `개새끼`, `강간`처럼 흔한 단어지만 LoL 목록에도 들어 있어서 함께 보류했습니다.
- 문의: 2026-12-06 저장소 주인에게 이용 조건을 묻는 이슈(https://github.com/Tanat05/korean-profanity-resources/issues/2)를 올렸다가 같은 날 운영자 요청으로 취소(닫음)했습니다. 현재 진행 중인 문의는 없습니다.

## 영향

이 단어들이 들어간 글은 더 이상 자동으로 운영진 검토 대기로 가지 않습니다. 직접 작성한 규칙(`content-rules.ts`의 나머지 단어, 초성·은어·비방·링크·연락처 규칙)은 계속 적용됩니다.

## 되돌리는 방법

운영자가 다시 쓰기로 결정하면(필요하면 이용 조건을 먼저 확인한 뒤) 파일을 원래 위치로 옮기고, `content-rules.ts`와 `moderation.ts`에서 다시 불러오도록 이 변경을 되돌린 뒤 `moderate-post` 함수를 다시 배포합니다. 허락받은 조건(라이선스, 출처 표기)은 `THIRD_PARTY_NOTICES.md`에 기록합니다.
