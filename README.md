# 에티카 학습서

스피노자 『에티카』(Ethica Ordine Geometrico Demonstrata)를 읽고 번역하며 공부하기 위한 작업 공간입니다.
한국어 번역(`ko/`)은 **라틴어를 저본**으로 하고, 영어와 네덜란드어는 참고로 나란히 둡니다. 1~5부 번역과 2차 검토를 마쳤고, 번역 아래에 붙는 해설·학습 노트·HTML 뷰어까지 갖추었습니다.

- **라틴어**: Spinoza, *Ethica* (1677) 전사본. sacred-texts.com에서 복사한 텍스트이고 저본으로 쓰인 교정본은 확인되지 않았습니다. 학술 인용이나 쟁점 구절은 Gebhardt 등 교정본으로 한 번 더 확인하세요.
- **영어**: Project Gutenberg #3800 (R. H. M. Elwes 영역, 라틴어에서 번역)
- **네덜란드어**: Project Gutenberg #15497 (Nico van Suchtelen 역)

## 폴더 구조

| 경로 | 내용 | 수정 |
|---|---|---|
| `document/` | 원본 txt, HTML, 표지 | 건드리지 않음 |
| `en/part1.md` ~ `part5.md` | 영어 원문 (HTML에서 자동 변환) | 자동 생성, 직접 수정 금지 |
| `la/part1.md` ~ `part5.md` | 라틴어 원문 (`document/라틴어/에티카N.txt`에서 자동 변환) | 자동 생성, 직접 수정 금지 |
| `nl/part1.md` ~ `part5.md` | 네덜란드어판 (Nico van Suchtelen 역, `document/pg15497-h/`에서 자동 변환) | 자동 생성, 직접 수정 금지 |
| `ko/part1.md` ~ `part5.md` | 한국어 번역 (1~5부 번역 및 2차 검토 완료; 저본은 라틴어. 검토 기록은 `notes/review-all.md`) | **여기에 번역** |
| `notes/` | 학습 가이드(읽기 순서, 핵심어, 부별 요약, 개념 도식·표 `diagrams.md`, 질문과 답 `qa.md`, 논리 검토 `logic-review.md`, 라틴어 독해 노트 `latin-grammar.md`·`latin-vocab.md`), 자가 점검 문제집(`quiz-part1.md` ~ `quiz-part5.md`), 용어집, 검토 노트, 의존 관계 지도 | 직접 작성 (`dependency-map.md`만 `tools/build-dependency-map.mjs`로 자동 생성) |
| `gloss/part1.md` ~ `part5.md` | 정리·증명 해설(현대 한국어, 번역문 아래 접이식으로 HTML에 표시). 형식은 `ko/`와 같은 앵커. 작성 원칙은 `notes/gloss-guide.md`, 검사는 `node tools/check-gloss.mjs` | 직접 작성 |
| `index.html` | 맨 위 폴더에서 바로 열 수 있게 `html/index.html`로 보내 주는 입구 (직접 작성, 고칠 일 없음) | 직접 작성 |
| `html/` | 한국어 번역 + 해설 + 라틴어·영어 대조 보기, 항목별 의존 관계, 검색(`search-index.js`), 읽은 곳 표시, `html/notes/`에 용어집·검토 노트·문제집 등 `html/ttp/`에 『신학정치론』 번역, `html/tdie/`에 『지성개선론』 번역 (`html/index.html`을 브라우저로 열기) | 자동 생성, 직접 수정 금지 |
| `logic/part1.md` ~ | 증명·따름정리의 **논증 구조**(단계·기호·근거 열, 번역문 아래 접이식으로 HTML에 표시). 1~5부 전체(한 줄짜리 증명 제외) + 논증이 있는 주석 일부. 같은 앵커 ID, 표기법은 `notes/notation.md`, 검사는 `node tools/check-logic.mjs` | 직접 작성 |
| `ttp/la/ch00.md` ~ `ch20.md`, `ttp/en/…` | 『신학정치론』 서문·1~20장의 라틴어(spinozaetnous.org, Gebhardt판 전사, CC BY-NC 2.0 FR)·영어(Elwes 역, PG #989~992). 원문은 `document/신학정치론/` | 자동 생성(`node tools/convert-ttp.mjs`), 직접 수정 금지 |
| `tdie/la/tdie.md`, `tdie/en/tdie.md` | 『지성개선론』(Tractatus de Intellectus Emendatione) 110절과 저자 주 31개의 라틴어(spinozaetnous.org 전사, CC BY-NC 2.0 FR, 판본 미상)·영어(Elwes 역, PG #1016). 원문은 `document/이해의증진/` | 자동 생성(`node tools/convert-tdie.mjs`), 직접 수정 금지 |
| `tdie/ko/tdie.md` | 『지성개선론』 한국어 번역(저본 라틴어). 번역이 한 줄이라도 있으면 변환기가 덮어쓰지 않음. 검사는 `node tools/check-tdie.mjs`. 번역어·대응표·검토 기록은 `notes/tdie-terms.md`, `notes/tdie-ethica-map.md`, `notes/review-tdie.md` | **여기에 번역** |
| `ttp/ko/ch00.md` ~ `ch20.md` | 『신학정치론』 한국어 번역(저본 라틴어). 번역이 한 줄이라도 있으면 변환기가 덮어쓰지 않음. 검사는 `node tools/check-ttp.mjs`. 개요·대응표는 `notes/ttp-guide.md`, `notes/ttp-ethica-map.md` | **여기에 번역** |
| `tools/build-html.mjs` | `ko/`·`la/`·`en/`·`gloss/`·`logic/`·`notes/` md → `html/` 생성 (`node tools/build-html.mjs`). 의존 관계·검색 색인도 여기서 만듭니다. 노트 변환은 `tools/build-notes-html.mjs`, 신학정치론 변환은 `tools/build-ttp-html.mjs`, 지성개선론 변환은 `tools/build-tdie-html.mjs`, 화면 자원(`app.js`, `style.css`)은 `tools/html-assets/` | 직접 작성 |
| `tools/intro-align.json` | 1부 부록, 3~5부 서문을 번역·라틴어·영어 대응 단락으로 나누어 HTML에 보이는 표(각 행 = 세 언어의 시작 문구). 원문 파일은 건드리지 않고 화면만 나눕니다. 시작 문구를 못 찾으면 `build-html.mjs`가 오류를 냅니다. 번역 문장을 고쳐 시작 문구가 달라졌으면 여기도 고치세요 | 직접 작성 |
| `tools/build-dependency-map.mjs` | `ko/` 인용 링크 → `notes/dependency-map.md` | 직접 작성 |
| `tools/check-links.mjs`, `tools/check-gloss.mjs`, `tools/check-logic.mjs` | md 내부 링크 검사, 해설 검사(ID·길이·금지어·링크·커버리지), 논증 층 검사(ID·단계 번호·단계 참조·번역문이 인용한 근거의 누락) | 직접 작성 |
| `tools/convert.mjs`, `convert-la.mjs`, `convert-nl.mjs`, `lib-align.mjs` | 영어·라틴어·네덜란드어 원문 → md 변환과 판본 대조 | 직접 작성 |
| `tools/fill-ko.mjs` | 번역 청크를 `ko/`의 `<!-- TODO -->` 자리에 채우는 보조 도구 (번역 완료 후에는 쓸 일이 없음) | 직접 작성 |

## 항목 ID 체계

모든 정의, 공리, 정리에 `E{부}{종류}{번호}` 형태의 ID를 붙였습니다. `en/`과 `ko/`의 헤딩 ID가 같아서 원문과 번역을 1:1로 대조할 수 있습니다.

| ID 예 | 의미 | 연구서의 관용 표기 |
|---|---|---|
| `E1D3` | 1부 정의 3 | E1def3 |
| `E1A7` | 1부 공리 7 | E1ax7 |
| `E1P11` | 1부 정리 11 | E1p11 |
| `E1P11d` | 정리 11의 증명 (`<a id>` 앵커) | E1p11d |
| `E1P8s2` | 정리 8의 둘째 주석 | E1p8s2 |
| `E1P6c` | 정리 6의 따름정리 | E1p6c |
| `E2Post1` | 2부 요청(Postulate) 1 | |
| `E2L1` | 2부 보조정리 1 (13정리 이후의 물체론) | |
| `E2PA1`, `E2LA1` | 2부 물체론의 공리 (보조정리 앞/뒤) | |
| `E3Aff1` | 3부 「정동의 정의」 1 (영어판 제목은 "Definitions of the Emotions") | E3da1 |
| `E3AffGen` | 3부 「정동의 일반적 정의」 | |
| `E4App1` | 4부 부록 1항 | E4app1 |

앵커는 소문자입니다. 예: `en/part1.md#e1p11`. 증명·주석 등의 앵커는 ID 뒤에 `d`(증명), `c`(따름정리), `s`(주석), `x`(설명), `n`(N.B.)이 붙고 번호가 있으면 번호도 붙습니다. 같은 항목에 같은 종류가 또 있으면 `_2`가 붙습니다(예: 다른 증명 `e1p11a_2`). 앵커가 없는 서문·부록 소개는 해설에서 `secN-intro`(N은 그 부 안의 `##` 순번)로 가리킵니다.

## 번역·해설 작업 방법 (이어서 고칠 때)

1. 번역은 `ko/partN.md`에서 고칩니다. 저본은 `la/`이고 `en/`·`nl/`은 참고입니다. 번역어는 `notes/glossary.md`에 맞추고, 용어를 바꾸면 용어집부터 고칩니다.
2. 증명 속 상호 참조는 `ko/` 안의 링크(`[정리 7](#e1p7)`, 다른 부는 `[정리 7](part3.md#e3p7)`)로 답니다. 이 링크가 HTML의 "의존 관계"와 `notes/dependency-map.md`의 재료이므로, 링크를 고치면 `node tools/build-dependency-map.mjs`를 다시 실행하세요.
3. `ko/`는 번역이 한 줄이라도 들어 있으면 변환 스크립트가 **덮어쓰지 않습니다**(골격 상태일 때만 갱신, `FORCE_KO=1`을 줘야만 강제 재생성). `gloss/`도 직접 작성하는 파일이므로 고친 뒤 `node tools/check-gloss.mjs`로 검사합니다.
4. 문제집(`notes/quiz-partN.md`)의 답안은 `ko/`와 `gloss/`의 내용에 근거하므로, 번역이나 해설을 크게 고치면 해당 답안도 함께 확인하세요.
5. 『신학정치론』은 에티카와 따로 `ttp/`에 둡니다(`ko/`·`gloss/`에는 넣지 않습니다). 번역은 `ttp/ko/chNN.md`(`ch00` = 서문)에서 고치고, 저본은 라틴어(`ttp/la/`), 참고는 영어(`ttp/en/`, Elwes 역)입니다. `ttp/en/`·`ttp/la/`는 자동 생성이므로 고치지 않습니다.
   - 단락 구분과 앵커(`ttpNpM`)는 영어판을 따르고, 저자 주(`ttpnK`, `## 저자 주`)는 라틴어판 번호를 따릅니다. 영어판은 주 번호와 나눔이 달라 HTML에서는 영어 주를 따로 모아 보여 줍니다. 라틴어는 단락 대응이 없어 HTML 장 끝에 원문 전체를 둡니다.
   - 번역어는 에티카 용어집에 맞추되, 다른 말(통치권·최고 권력·자연권·섭리 등)은 `notes/ttp-terms.md`에 기록합니다. 번역어를 바꾸면 이 노트부터 고치세요. 에티카와의 연결은 `notes/ttp-guide.md`, `notes/ttp-ethica-map.md`, 번역 검토 기록은 `notes/review-ttp.md`에 있습니다(`notes/ttp-alignment.md`는 자동 생성).
   - 고친 뒤에는 `node tools/check-ttp.mjs`(앵커·주 링크·`[EN]`/`[LA]` 링크 검사)와 `node tools/check-links.mjs`, `node tools/build-html.mjs`를 실행합니다. HTML은 `html/ttp/`에 만들어집니다.
6. 『지성개선론』도 에티카와 따로 `tdie/`에 둡니다. 번역은 `tdie/ko/tdie.md` 한 파일에서 고치고, 저본은 라틴어(`tdie/la/`), 참고는 영어(`tdie/en/`, Elwes 역)입니다. `tdie/en/`·`tdie/la/`는 자동 생성이므로 고치지 않습니다.
   - 절은 `### TdIE §N`과 앵커 `tdieN`(§1~§110), 저자 주는 `tdienK`(본문에 나오는 순서, 1~31)입니다. 영어판의 번역자 주는 `tdienT1`입니다. 15개 장 제목(I~XV)은 라틴어 전사본의 제목을 따릅니다.
   - 번역어는 `notes/tdie-terms.md`, 에티카와의 연결은 `notes/tdie-ethica-map.md`, 검토 기록은 `notes/review-tdie.md`에 있습니다. 번역어를 바꾸면 용어 노트부터 고치세요.
   - 고친 뒤에는 `node tools/check-tdie.mjs`, `node tools/check-links.mjs`, `node tools/build-html.mjs`를 실행합니다. HTML은 `html/tdie/`에 장(I~XV)별로 만들어집니다.

## 원문의 한계 (Elwes 영역)

- 19세기 영어 번역이라 용어가 현대 연구서와 다릅니다. 가장 큰 차이는 `affectus`를 emotion, `affectio`를 modification, `laetitia/tristitia`를 pleasure/pain, `conatus`를 endeavour로 옮긴 점입니다. 연구서를 함께 읽을 때는 `notes/glossary.md`의 대조표를 보세요.
- 원서에서 로마 숫자를 약식으로 인용합니다 (`II. xl. note`, `Pt. i., Prop. xvi.`). 대부분 링크로 바꿨지만 `Ax. i. after Lemma iii.` 같은 복합 표기는 일부 원문 그대로입니다.
- 3부 서두의 서문은 원문에 제목이 없어 `Preface`로 표기했습니다.
- 각주 17개는 Elwes의 주(註)이며 md 각주로 파일 끝에 모았습니다.

## 변환 스크립트

```bash
node tools/convert.mjs        # HTML → en/, ko/ 골격
node tools/convert-la.mjs     # 라틴어 txt → la/, notes/alignment-la-en.md (convert.mjs를 먼저 실행)
node tools/convert-nl.mjs     # 네덜란드어 HTML → nl/, notes/nl-*.md, notes/alignment-nl-en.md (convert.mjs를 먼저 실행)
node tools/convert-ttp.mjs    # 신학정치론 영어·라틴어 원문 → ttp/en/, ttp/la/, notes/ttp-alignment.md (ttp/ko/는 번역이 있으면 덮어쓰지 않음)
node tools/convert-tdie.mjs   # 지성개선론 영어·라틴어 원문 → tdie/en/, tdie/la/ (tdie/ko/는 번역이 있으면 덮어쓰지 않음)
```

번역·해설·노트를 고친 뒤에는 아래 순서로 갱신하고 검사합니다.

```bash
node tools/build-dependency-map.mjs   # ko/ 인용 링크 → notes/dependency-map.md
node tools/build-html.mjs             # md → html/ (두 번 실행해도 결과가 같고, 끝에 링크 검사 결과를 출력)
node tools/check-links.mjs            # md 내부 링크 검사
node tools/check-gloss.mjs            # 해설 검사
node tools/check-logic.mjs            # 논증 구조 층 검사
node tools/check-ttp.mjs              # 신학정치론 앵커·주·링크 검사
node tools/check-tdie.mjs             # 지성개선론 앵커·주·링크·번역 진행 검사
```

### 네덜란드어판(nl/) 메모

- 번역자 Nico van Suchtelen(Wereldbibliotheek). 서문(Voorwoord)에 "October 1915"로 날짜가 적혀 있습니다 (`notes/nl-voorwoord.md`).
- 본문 `( )`는 스피노자 자신의 삽입이고 `[ ]`는 번역자의 보충입니다. 마크다운과 겹치지 않도록 `\[ \]`로 이스케이프했습니다.
- 번역자 주 82개는 `notes/nl-aanteekeningen.md`에 모았고 본문에서 `[A5]` 식 표시로 링크됩니다. 용어 선택 근거(substantie, attribuut, bestaanswijzen 등)가 들어 있습니다.
- `Handeling ter verbetering van het verstand`(지성개선론) 서문은 `notes/nl-inleiding-verbetering.md`에 따로 있습니다.
- 라벨은 네덜란드어 그대로입니다 (Grondwaarheid=공리, Stelling=정리, Bewijs=증명, Gevolg=따름정리, Opmerking=주석, Toelichting=설명, Aanhangsel=부록).
- 원문의 오류·차이를 그대로 보존했습니다: 3부에는 요청(Postulaat) II가 없고(다른 곳에서 인용도 없음), 2부의 둘째 `Stelling XXVI`은 36번으로 보정했으며, 4부 정리 23은 정리 진술 없이 증명 문장만 실려 있습니다. 증명 라벨이 빠진 E1P35, E3P6, E4P8의 증명은 직전 정리 뒤 무표시 문단으로 보고 증명으로 처리했습니다.
- 영어·라틴어판과의 구조 차이 13건은 `notes/alignment-nl-en.md`에 있습니다.

- 라틴어 변환은 입력 txt를 고치지 않고, 복사할 때 섞인 웹 광고 줄 제거, 깨진 기호(`Iƒ`→`I°`, `P™nitentia`→`Pœnitentia`) 복원만 합니다. 그 밖의 철자는 원문 그대로입니다.
- 라틴어 상호 참조(`per propositionem 7`, `per definitiones 3 et 5`, `propositione 16 partis I`)도 같은 ID로 링크됩니다.
- `notes/alignment-la-en.md`는 영어판과 라틴어판의 항목·블록 차이 목록입니다. 번역할 때 두 판본이 다르게 구성된 곳을 확인하는 용도입니다.

`tools/`의 스크립트는 모두 의존성이 없는 Node 스크립트이고, `en/`, `la/`와 `notes/`의 자동 생성 파일은 실행할 때마다 새로 만들어집니다. 부별 정리 수(36 / 49 / 59 / 73 / 42, 합계 259)를 출력하고 구조상 이상이 있으면 경고를 냅니다.

## 시작하기

처음이라면 `notes/reading-guide.md`(입문자용 읽기 순서와 단계별 점검 질문)를 먼저 보고, `notes/glossary-quick.md`(핵심어 12가지)와 부별 요약(`notes/part1-summary.md` ~ `part5-summary.md`)을 곁들여 읽으세요. HTML로는 `html/index.html`의 노트 목록에 있습니다. 읽은 뒤에는 `notes/quiz-part1.md` ~ `quiz-part5.md`로 스스로 점검하고, 구조가 헷갈리면 `notes/diagrams.md`를 보세요. HTML 뷰어에는 검색, 읽은 곳 표시(브라우저에만 저장), 항목별 "의존 관계"가 있습니다.

### 웹에 올려 폰·PC에서 쓰기

공개 주소: https://ajornamento.github.io/ethica/ (GitHub Pages가 `gh-pages` 브랜치의 루트를 서비스합니다). 내용을 고친 뒤에는 `node tools/build-html.mjs`로 `html/`을 새로 만들고 커밋한 다음 `node tools/publish-pages.mjs`를 실행하면 `html/`만 `gh-pages`로 올라갑니다.

`html/` 폴더를 https 주소의 정적 호스팅(GitHub Pages, Netlify 등)에 그대로 올리면 다음이 동작합니다. 파일을 직접 열거나(`file://`) 서버 주소가 http일 때는 아래 기능이 꺼지거나 일부만 동작합니다.

- **홈 화면에 추가:** 헤더의 "홈 화면에 추가" 버튼. 안드로이드 Chrome과 PC의 Chrome·Edge는 설치 창이 바로 뜨고, 아이폰 Safari와 그 밖의 환경은 방법을 안내하는 창이 뜹니다. `manifest.webmanifest`, 아이콘, `sw.js`(한 번 열어 본 페이지를 오프라인에서도 열리게 하는 캐시)가 이를 받칩니다. 아이콘 디자인을 바꾸려면 `node tools/make-icons.mjs`를 실행하세요.
- **주소 복사:** 헤더의 "주소 복사" 버튼이 지금 보고 있는 페이지의 주소를 복사합니다. 카카오톡 등으로 특정 정리 링크를 공유할 때 씁니다.
- **카카오톡 안에서 열렸을 때:** 카카오톡 인앱 브라우저를 알아보고 기본 브라우저로 열기를 한 번 자동으로 시도하며, 안 되면 화면 위 노란 막대의 "브라우저로 열기" 버튼으로 엽니다. 인앱 브라우저는 읽은 기록이 기본 브라우저와 따로 저장되고 홈 화면 추가도 안 되기 때문입니다.
