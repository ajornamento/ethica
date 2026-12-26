# 라틴어 독해 1: 기능어와 구문

라틴어 원문(`la/`, 신학정치론 `ttp/la/`, 지성개선론 `tdie/la/`)을 직접 읽을 때 문장을 끊어 주는 말들을 따로 모았습니다. 『에티카』 1~5부 라틴어 약 7.1만 어를 세어 보면 가장 많이 나오는 말은 철학 용어가 아니라 *et*(1846), *per*(1337), *est*(1188), *quod*(971), *ex*, *in*, *non*, *ut*입니다. 이 말들의 쓰임을 알면 문장의 뼈대가 먼저 보이고, 모르는 철학 용어는 [용어집](glossary.md)과 짝 노트인 [빈출 어휘](latin-vocab.md)에서 찾으면 됩니다.

이 노트는 문법책이 아니라 **스피노자를 읽는 데 필요한 만큼만** 추린 것입니다. 변화표는 읽다가 형태를 알아볼 때 쓰는 용도이고, 외우기보다 자주 펼쳐 보세요. 예문은 모두 이 저장소의 라틴어 원문에서 그대로 가져왔고, 번역은 `ko/`의 번역과 같습니다. 표준 문법서(Allen & Greenough, Gildersleeve & Lodge)와 사전(Lewis & Short)으로 한 번 더 확인하면 좋습니다.

## 0. 읽기 전에: 철자·약어

- **철자 차이.** 『에티카』 전사본은 *æ*(*quæ, naturæ, præter*), 때로 *œ*를 쓰고 *j*를 씁니다(*jam, ejus, hujus*). 신학정치론·지성개선론 전사본은 *ae*(*quae, naturae*)로 쓰고 *j*와 *i*가 섞여 있습니다(*eius, iam*). 같은 말입니다. 사전에서 찾을 때는 *æ* → *ae*, *j* → *i*로 바꿔 찾으세요.
- **약어.** *prop.*(propositio, 정리), *schol.*(scholium, 주석), *coroll.*(corollarium, 따름정리), *def.*(definitio), *ax.*(axioma), *lem.*(lemma), *post.*(postulatum), *Q.E.D.*(quod erat demonstrandum, "이것이 증명되어야 할 것이었다"), *etc.*(et cetera), *cap.*(caput, 장), *lib.*(liber, 책), *v.*(versus, 절).
- **"이 부의".** *propositio hujus*(이 부의 정리), *partis I*(1부의): *hujus*는 *hic*의 속격으로 "이것의, 이 (책·부)의"입니다. 증명 속 괄호 *(per propositionem 7 partis III)*는 "3부 정리 7에 의해"입니다.
- **로마 숫자 서수.** *I°, II°, III°*는 "첫째, 둘째, 셋째"입니다([E2P40s2](../ko/part2.md#e2p40s2)).

## 1. 관계대명사 *qui, quae, quod*

『에티카』에서 *quod*는 971번, *quæ*는 631번, *qui*는 371번 나옵니다. 정의·정리의 문장은 대부분 관계절로 길어지므로 가장 먼저 익혀야 할 말입니다.

### 1.1 변화표

| 격 | 남성 단수 | 여성 단수 | 중성 단수 | 남성 복수 | 여성 복수 | 중성 복수 |
|---|---|---|---|---|---|---|
| 주격 | qui | quae (quæ) | quod | qui | quae (quæ) | quae (quæ) |
| 속격 | cujus | cujus | cujus | quorum | quarum | quorum |
| 여격 | cui | cui | cui | quibus | quibus | quibus |
| 대격 | quem | quam | quod | quos | quas | quae (quæ) |
| 탈격 | quo | qua | quo | quibus | quibus | quibus |

### 1.2 쓰임의 원칙

1. **성·수는 선행사에 맞추고, 격은 관계절 안에서의 기능이 정한다.** 예를 들어 *id quod in se est*에서 *quod*는 선행사 *id*(중성 단수)에 맞춘 중성 단수이고, 관계절 *quod in se est* 안에서는 주어이므로 주격입니다. "자기 안에 있는 것."
2. **선행사가 생략되거나 *id, ea*로 대신되기도 한다.** *id quod* "…하는 것", *ea quae* "…하는 것들", *is qui* "…하는 사람"은 하나의 덩어리로 읽습니다.
3. **전치사가 관계사 앞에 놓인다.** *a quo*(그것에 의해), *per quam*(그것을 통해), *ex quibus*(그것들로부터), *in quo*(그것 안에서).
4. **복수·분배 구문.** *quorum unumquodque* "그것들 각각이" (속격 + *unumquodque*).
5. **연결 관계사.** 문장 맨 앞의 *Quod*, *Quæ*, *Quare*는 "그리고 이것은", "그러므로"로 앞 문장과 이어 줍니다. 『에티카』의 주석이 *Quod ...*로 시작하면 보통 "이는 …"입니다.

### 1.3 형태가 겹쳐서 헷갈리는 것

| 형태 | 가능한 해석 | 가르는 방법 |
|---|---|---|
| *quae (quæ)* | 여성 단수 주격 / 중성 복수 주격·대격 / 여성 복수 주격 | 선행사와 동사의 수·성을 본다 |
| *quod* | 중성 단수 관계대명사 (주격·대격) / 접속사 "~라는 것, ~이므로, ~이라고" | 뒤에 동사로 끝나는 절이 오고 앞에 선행사가 없으면 접속사 |
| *quo* | 남·중 단수 탈격 "그것으로써" / 부사 "그리하여" / *quo magis ... eo magis* "~할수록 더" | 뒤에 *eo*가 짝으로 있으면 비교 구문 |
| *qua* | 여성 단수 탈격 / 부사 "~하는 한에서, ~로써" | 앞에 선행사 명사가 있는가 |
| *quam* | 여성 단수 대격 / 비교 "~보다" / 감탄·정도 "얼마나" / *tam ... quam* "~만큼 ~도" | 앞에 비교급·*magis*·*minus*가 있으면 비교 |
| *quibus* | 여·탈격 복수 | 전치사 유무, 동사 지배를 본다 |
| *cujus* | 속격 (남·여·중 모두) | 선행사가 소유자 |

### 1.4 같은 계열 말

| 말 | 뜻 | 예 |
|---|---|---|
| *quicquid* | …하는 것은 무엇이든 | [E1P15](../ko/part1.md#e1p15) *Quicquid est, in Deo est* "존재하는 것은 무엇이든 신 안에 있다" |
| *quatenus* | …하는 한에서 (정도·관점의 한정) | 442번 나오는 에티카의 대표어. 아래 2.5 참조 |
| *quantum* | …하는 만큼 | [E3P6](../ko/part3.md#e3p6) *quantum in se est* "자신 안에 있는 한에서" |
| *qualis, talis* | 어떠한, 그러한 | |
| *quidam, aliquis, aliquid* | 어떤 (것·사람) | 3.3 참조 |
| *unusquisque, unaquæque res* | 각각의 (사람·사물) | [E3P6](../ko/part3.md#e3p6) *Unaquæque res ... conatur* "각각의 사물은 …노력한다" |
| *quis, quid* | 누가, 무엇을 (의문) / *si, nisi, ne* 뒤에서는 "누군가, 무엇인가" | [E3P2](../ko/part3.md#e3p2) *si quid est* "(만일) 무엇이 있다면" |

### 1.5 예문으로 읽기

> [E1D3](../ko/part1.md#e1d3) *Per substantiam intelligo **id quod** in se est et per se concipitur hoc est **id cujus** conceptus non indiget conceptu alterius rei **a quo** formari debeat.*

1. *Per substantiam intelligo* — "실체란 …라고 나는 이해한다". 정의의 틀입니다(5.1).
2. *id quod in se est et per se concipitur* — *id*(선행사) + *quod*(관계대명사, 주격) + 동사 둘(*est, concipitur*). "자기 안에 있고 자기를 통해 파악되는 것."
3. *hoc est* — "곧, 다시 말해".
4. *id cujus conceptus non indiget conceptu alterius rei* — *cujus conceptus*는 "그것의 개념이", *indiget*은 탈격을 지배("…을 필요로 하다"): "그 개념이 다른 사물의 개념을 필요로 하지 않는 것."
5. *a quo formari debeat* — *quo*는 바로 앞의 *conceptu*(남성 단수 탈격, "개념")를 받는 관계대명사이고(*rei*는 여성이라 *qua*가 되었을 것입니다), *a quo*는 "그것으로부터". 수동 부정사 *formari*와 *debeat*(접속법)가 이어져 "(개념이) 그것으로부터 형성되어야 하는". 관계절의 접속법은 "…해야 하는 그런"이라는 성격·목적을 나타냅니다. 이처럼 선행사는 가장 가까운 명사가 아닐 수 있으므로 성·수를 맞춰 확인합니다.

번역: "실체란 자기 안에 있으며 자기를 통해 파악되는 것이라고 나는 이해한다. 다시 말해 그 개념이 형성되기 위해 다른 사물의 개념을 필요로 하지 않는 것이다."

## 2. 접속사와 접속부사

접속사는 논증의 **단계 표시**이기도 합니다. 증명에서 *nam, enim*(근거), *ergo, adeoque*(귀결), *si*(가정), *atqui ... absurdum*(귀류)이 보이면 문장 의미를 모르는 채로도 증명의 골격이 읽힙니다.

### 2.1 나열·병렬

| 말 | 뜻 | 비고 |
|---|---|---|
| *et* | 그리고 | 1846번. *et ... et* "…도 …도" |
| *-que* | 그리고 | 앞 낱말에 붙는다: *proptereaque* "그리고 그 때문에" |
| *ac, atque* | 그리고 (더 강하게 연결) | *atque adeo* "그리하여" |
| *nec, neque* | 그리고 …아니다 (*et non*) | *nec ... nec* "…도 …도 아니다". [E1P15](../ko/part1.md#e1p15) *nihil sine Deo esse neque concipi potest* "아무것도 존재할 수도 파악될 수도 없다" |
| *vel* | 또는 (선택·바꿔 말하기) | *vel ... vel* "…든 …든" |
| *aut* | 또는 (택일, 배타적) | *aut ... aut* "둘 중 하나" |
| *sive, seu* | 또는 / 곧 / …이든 …이든 | 아래 2.2 |
| *non tantum ... sed etiam* | …뿐 아니라 …도 | [E1P25](../ko/part1.md#e1p25) *non tantum est causa efficiens rerum existentiæ sed etiam essentiæ* |
| *tum ... tum, jam ... jam* | 때로는 …때로는 | [E2P7s](../ko/part2.md#e2p7s) *jam sub hoc jam sub illo attributo* |
| *deinde, porro, denique* | 다음으로, 더 나아가, 마지막으로 | 논증의 순서 |
| *præterea (praeterea)* | 그 밖에 | |
| *etiam, quoque* | …도, 또한 | *etiam*은 276번. *quoque*는 거의 안 나옴(2번) |

### 2.2 *sive / seu*: 같은 것을 두 이름으로 부를 때

*sive*는 두 가지로 읽습니다.

- **동일시("곧")**: *Deus sive substantia ...* "신, 곧 실체는 …" ([E1P11](../ko/part1.md#e1p11)). *ratio seu causa* "이유 곧 원인". 이때 *sive*는 두 말이 **같은 것**임을 단언합니다. 4부 서문의 *Deus seu Natura* "신 곧 자연"이 유명합니다.
- **선택("…이든 …이든")**: *sive ... sive* "…이든 …이든". [E1P31](../ko/part1.md#e1p31) *sive is finitus sit sive infinitus* "그것이 유한하든 무한하든" (접속법 *sit*과 함께).

둘을 가르는 법: *sive*가 하나만 있고 명사가 바로 이어지면 동일시, *sive ... sive*로 짝이 있고 동사가 접속법이면 선택입니다.

### 2.3 대립·양보

| 말 | 뜻 | 비고 |
|---|---|---|
| *sed* | 그러나 | 앞을 부정하고 바로잡는 "…가 아니라 …이다" ([E5P42](../ko/part5.md#e5p42)) |
| *at* | 그러나, 한편 (반론·대비를 여는 말) | [E1P5d](../ko/part1.md#e1p5d) *At si ex diversitate affectionum ...* "그러나 촉발의 차이로 구별된다면" |
| *autem* | 한편, 그러나 (두 번째 자리에 놓임) | 3부 정의에서 *Inadæquatam autem ...* |
| *vero* | 참으로, 그러나 (두 번째 자리) | |
| *tamen* | 그래도, 그럼에도 | |
| *atqui* | 그런데 (귀류법에서 "그런데 이것은 불합리하다") | [E1P11d](../ko/part1.md#e1p11d) *Atqui hoc (per propositionem 7) est absurdum* |
| *contra* | 반대로 | 160번. 전치사(+대격 "~에 반하여")이기도 하고 부사이기도 하다 |
| *quamvis* | 비록 …이지만 (+접속법) | [E5P41](../ko/part5.md#e5p41) *Quamvis nesciremus ...* "우리가 …을 몰랐다 해도" |
| *licet, etsi, tametsi* | …이라 해도 | 드물다 |

### 2.4 이유·결과

| 말 | 뜻 | 비고 |
|---|---|---|
| *nam, enim* | 왜냐하면 | *enim*은 문장의 두 번째 자리에 놓인다. 증명 안에서 근거를 대는 말 |
| *quia, quod, quoniam, quandoquidem* | …이므로 | *quia* 157, *quoniam* 17, *quandoquidem* 41. 직설법과 쓰이는 것이 일반적 |
| *cum* | …때, …이므로 (+접속법) | 아래 2.6 |
| *ergo, igitur* | 그러므로 | 증명의 결론. *igitur*는 보통 두 번째 자리 |
| *itaque* | 그래서 | |
| *adeo* | 그러므로 / 그 정도로 | 143번. 문맥에서 "그러므로"일 때가 많다 |
| *adeoque* | 그러므로 (*adeo + que*) | 108번 |
| *consequenter* | 따라서, 결과적으로 | |
| *proinde, quare, ideo, propterea* | 그러므로, 그 때문에 | *ideo ... quia* "…이기 때문에 그래서" 짝이 많다. [E5P42](../ko/part5.md#e5p42) *quia eadem gaudemus, ideo libidines coercere possumus* |
| *hinc, unde* | 이로부터, 그리하여 | *Hinc sequitur ...* "이로부터 …가 따라 나온다" |
| *sequitur* | …가 따라 나온다 | 증명과 따름정리의 핵심 동사 |

### 2.5 한정·비례: *quatenus, eatenus, quantum, quo ... eo*

에티카의 철학적 정밀함은 이 말들에서 나옵니다. "~이다"가 아니라 "~인 한에서 ~이다"가 많습니다.

| 말 | 뜻 |
|---|---|
| *quatenus* | …하는 한에서 (관점·정도의 한정). 442번 |
| *eatenus* | 그만큼, 그 한에서 (*quatenus*의 짝) |
| *quantum* | …하는 만큼 |
| *quamdiu* | …하는 동안 |
| *nisi quatenus* | …하는 경우를 빼고는 ([E2P23](../ko/part2.md#e2p23) *Mens se ipsam non cognoscit nisi quatenus corporis affectionum ideas percipit* "정신은 신체의 촉발들의 관념을 지각하는 한에서가 아니면 자기 자신을 인식하지 못한다") |
| *quo magis ... eo magis* | …할수록 더 …하다 ([E4P37](../ko/part4.md#e4p37) *eo magis quo majorem Dei habuerit cognitionem* "신에 대해 더 큰 인식을 가질수록 더욱 그러하다") |

> [E4D8](../ko/part4.md#e4d8) *virtus **quatenus** ad hominem refertur, est ipsa hominis essentia* — "덕은 인간에게 관계되는 한에서, 인간의 본질 자체이다."

*quatenus*를 "~이므로"(원인)로 읽는 경우도 간혹 있는데, 에티카에서는 대부분 "~하는 한에서"입니다. 뜻이 어색하면 앞뒤 대비를 보세요.

### 2.6 *cum*, *ut*, *ne*, *si*, *dum*: 한 낱말 여러 뜻

**cum**

| 쓰임 | 뜻 | 예 |
|---|---|---|
| 전치사 + 탈격 | …와 함께 | [E5P23](../ko/part5.md#e5p23) *cum corpore* "신체와 함께" |
| 접속사 + 직설법 | …할 때 | *cum dicimus ...* "우리가 …라고 말할 때" |
| 접속사 + 접속법 | …이므로, …이지만 | [E1P5d](../ko/part1.md#e1p5d) *cum substantia sit prior natura suis affectionibus* "실체는 본성상 촉발들보다 먼저이므로" |

*cum*이 탈격 명사 옆에 있으면 전치사, 뒤에 절이 이어지고 동사가 있으면 접속사입니다.

**ut**

| 쓰임 | 뜻 | 예 |
|---|---|---|
| + 직설법 | …처럼 (비교·인용) | *ut ostendimus* "우리가 보인 것처럼", *ut patet* "분명하듯이" |
| + 접속법 | …하도록 (목적) / …하게 되도록 (결과) | [E1A3](../ko/part1.md#e1a3) *impossibile est **ut** effectus sequatur* "결과가 따라 나오는 것은 불가능하다" |
| 부사 | 마치 …처럼 | *ut ergo nullius finis causa existit* "그러므로 어떤 목적 때문에 존재하지 않는 것처럼" |

**ne** — 접속법 앞에서 "…하지 않도록". [E3P32](../ko/part3.md#e3p32) *conabimur efficere **ne** ille illa re potiatur* "우리는 그가 그것을 차지하지 못하도록 하려고 노력할 것이다."

**quominus, quin** — 방해·부정 뒤에서 "…하는 것을". [E4D2](../ko/part4.md#e4d2) *id quod ... impedire quominus boni alicujus simus compotes* "우리가 어떤 선을 얻는 것을 방해하는 것" (*impedire*가 "막다"이므로 *quominus*는 "…하는 것을"로 옮긴다).

**si, nisi, si non, dummodo** — 조건. 접속법의 시제로 현실·비현실이 갈린다(4.6). *si nulla detur determinata causa* "일정한 원인이 주어지지 않으면". *nisi* "…가 아니라면, …을 제외하고". *dummodo* "…하기만 하면".

**dum, donec, antequam, postquam, quoties** — 시간. *dum* "…하는 동안", *donec* "…할 때까지", *quoties* "…할 때마다".

### 2.7 설명의 표지

*nempe, scilicet, videlicet, nimirum*은 모두 "곧, 즉, 말하자면, 확실히"입니다. 앞에서 말한 것을 다시 풀어 주는 신호이므로 이 말이 나오면 "방금 말한 것의 구체적 내용이 이어진다"고 읽습니다. 에티카에서 *nempe* 80번, *scilicet* 62번. *hoc est*(= *id est*)는 "곧"이고, *exempli gratia*는 "예를 들어"입니다. *quasi, veluti*는 "마치".

## 3. 대명사·지시어

### 3.1 지시대명사 *hic, ille, is, idem, ipse*

| 말 | 뜻 | 용례 |
|---|---|---|
| *hic, haec, hoc* | 이것(화자 가까이, 방금 말한 것) | *hujus* "이것의", *his* "이것들로", *hac de causa* "이 이유로" |
| *ille, illa, illud* | 저것, 앞서 말한 그것 | *illa* 73번 |
| *is, ea, id* | 그것, 그 사람 (약한 지시. 관계사의 선행사) | *id quod, ea quæ* |
| *idem, eadem, idem* | 같은 것 | *eandem, eodem, eadem* |
| *ipse, ipsa, ipsum* | 바로 그것, 그 자체 | *ipsius rei* "그 사물 자체의", *ipsa virtus* "덕 자체" |

*is, ea, id* 변화(자주 틀리는 부분만):

| 격 | 남성 단수 | 여성 단수 | 중성 단수 | 복수(남·여·중) |
|---|---|---|---|---|
| 주격 | is | ea | id | ii (ei) / eae / ea |
| 속격 | ejus | ejus | ejus | eorum / earum / eorum |
| 여격 | ei | ei | ei | iis (eis) |
| 대격 | eum | eam | id | eos / eas / ea |
| 탈격 | eo | ea | eo | iis (eis) |

- *eo*는 대명사 탈격이기도 하고 부사("그만큼, 그리로")이기도 합니다. *eo magis* "그만큼 더".
- *idem*의 변화는 *is*에 *-dem*이 붙은 모양입니다. *eadem, eandem, eodem, eundem*. 어미가 *-dem*으로 끝나면 먼저 *idem*을 의심하세요.
- *ipse*는 명사나 대명사를 강조합니다: *ipsa hominis essentia* "인간의 본질 자체". 재귀 *se ipsum*과 함께 쓰이면 "자기 자신".

### 3.2 재귀대명사·소유 형용사: *se, sui, suus*

- *se, sui, sibi, se*는 3인칭 재귀대명사(성·수 구분 없음). *se ipsum*은 "자기 자신".
- *suus, sua, suum*은 "자기의, 그 자신의". 문장의 **주어**를 가리키면 재귀 소유, 다른 사람을 가리키면 *ejus, eorum*을 씁니다. *in suo esse perseverare* "자기 존재 안에 머무르다"([E3P6](../ko/part3.md#e3p6)). *conatus ... ipsius rei* "그 사물 자신의 노력".
- *ejus essentia*는 "그것의 본질"(앞서 나온 다른 것의), *sua essentia*는 "자기 본질"(주어의).

### 3.3 부정·의문

| 말 | 뜻 |
|---|---|
| *aliquis, aliquid; aliqua* | 어떤 사람·것 |
| *quidam* | 어떤 (특정하지만 말하지 않는) |
| *nemo, nullus, nihil* | 아무도 …않다, 어떤 …도 않다, 아무것도 …않다. *nihil* 203번 |
| *omnis, omnia, omnes* | 모든 |
| *alius, alter; alia, aliud* | 다른 (여럿 중 하나, 둘 중 하나) |
| *uterque* | 둘 다 |
| *quis, quid, cur, quomodo, ubi, unde* | 누가·무엇이, 왜, 어떻게, 어디서, 어디로부터 |

*nihil* 구문: *nihil aliud quam ...* "…일 뿐", *nihil est præter ipsius rei actualem essentiam* "그 사물의 현실적 본질 말고는 아무것도 아니다" ([E3P7](../ko/part3.md#e3p7)). 스피노자가 본질을 환원할 때 즐겨 쓰는 틀입니다.

### 3.4 인칭대명사

*nos, nostri, nobis*(우리): 증명에서 "우리가 보였듯이"라는 주체. *ego*는 거의 안 나오고 동사 어미 *-o, -i*가 "나는"을 대신합니다(*intelligo* "나는 이해한다", *dixi* "내가 말했다").

## 4. 전치사와 동사 구문

### 4.1 전치사: 어떤 격을 지배하나

| 격 | 전치사 | 뜻 |
|---|---|---|
| 탈격 | *a, ab* | …로부터, …에 의해 (수동태의 행위자) |
| | *e, ex* | …로부터 (안에서 밖으로, 원인·근거) |
| | *de* | …에 관하여, …로부터 |
| | *cum* | …와 함께 |
| | *sine* | …없이 |
| | *pro* | …를 위하여, …대신 |
| | *in* (정지) | …안에 (*in Deo est*) |
| | *sub* (정지) | …아래 (*sub specie æternitatis*) |
| 대격 | *ad* | …로, …를 향해, …에 대해 |
| | *per* | …를 통해, …에 의해 |
| | *inter* | …사이에 |
| | *contra* | …에 반해 |
| | *erga* | …에 대해 (정동의 대상) |
| | *propter* | …때문에 |
| | *post, circa, apud, supra, extra, secundum* | …뒤에, …에 관하여, …곁에, …위에, …바깥에, …에 따라 |
| 탈격·대격 | *in, sub* | 정지는 탈격, 이동·방향은 대격 (*in Deum* "신 쪽으로") |

*per*는 1337번 나옵니다. **정의**에서는 *Per X intelligo* "X란 …라고 이해한다"이고, **증명 속 근거**에서는 *per propositionem 7* "정리 7에 의해"입니다. 같은 전치사가 정의와 인용을 모두 이끌므로 문장 첫머리의 *Per*를 보면 일단 정의 형식을 의심하세요.

*ex* 구문: *ex necessitate divinæ naturæ ... sequi debent* "신적 본성의 필연성으로부터 …따라 나와야 한다"([E1P16](../ko/part1.md#e1p16)). *sequi*와 *ex*는 늘 짝입니다.

### 4.2 *esse* 변화와 가정 구문

| | 현재 | 미완료 | 미래 | 완료 |
|---|---|---|---|---|
| 직설법 | est, sunt | erat | erit | fuit, fuerunt |
| 접속법 | sit, sint | esset | — | fuerit |

- *est*는 단순한 "이다"뿐 아니라 "있다, 존재한다"입니다(*in se est* "자기 안에 있다").
- 접속법 *sit, esset, fuerit*는 가정·양보·종속절에 쓰입니다(4.6).
- *esse* 부정사는 "…이다, …임"으로 대격+부정사 구문(4.4)에 자주 나옵니다.

### 4.3 *posse, debere, solere* 등 조동사

*potest*(할 수 있다, 323번), *possunt, possumus, possit*; *debet*(…해야 한다), *solet, solemus*(…하곤 한다); *potuerunt*(할 수 있었다)는 [E1P33](../ko/part1.md#e1p33)에 나옵니다. 모두 부정사를 거느립니다: *non potest concipi* "파악될 수 없다". *fieri potest* "일어날 수 있다, 가능하다", *si fieri potest* "가능하다면".

### 4.4 대격 + 부정사 (간접 화법)

*dico, existimo, ostendimus, videmus, apparet, patet* 같은 "말·생각·보임"의 동사 뒤에는 **주어가 대격**, **동사가 부정사**로 바뀝니다. 한국어로는 "…가 …라고".

> [E1P11d](../ko/part1.md#e1p11d) *concipe, si fieri potest, **Deum non existere*** — "가능하다면, 신이 존재하지 않는다고 생각해 보라." (*Deus non existit*이 *Deum non existere*로)

> [E2P40s2](../ko/part2.md#e2p40s2) *clare apparet **nos multa percipere et notiones universales formare*** — "우리가 많은 것을 지각하고 보편 개념을 형성한다는 것이 분명해진다."

함정: 대격 명사 둘이 맞서 나오면 누가 주어인지 헷갈립니다. 부정사 *쪽의* 대격이 주어이고, 동사의 직접목적어는 그 뒤에 따로 옵니다.

*quod* 절도 같은 역할을 합니다: *ostendimus nempe **quod** quicquid ...* "…라는 것을 우리는 보였다"([E2P7s](../ko/part2.md#e2p7s)). 직설법·접속법과 함께 쓰이면 *quod*는 접속사입니다.

### 4.5 수동태와 탈형동사

- 수동 *-tur, -ntur*: *concipitur* "파악된다", *determinatur* "결정된다", *dicitur* "…라 불린다".
- **탈형동사**는 형태는 수동이지만 뜻은 능동입니다: *conari*(노력하다. *conatur* "노력한다"), *imaginari*(상상하다), *oriri*(생겨나다), *patior/pati*(겪다), *loqui*(말하다), *uti*(+탈격 "이용하다"), *sequi*(따르다). 사전에는 *conor, conari*로 나옵니다. *-ur*를 보고 곧장 "…된다"고 옮기지 말고 사전 형태를 확인하세요.
- 행위자: 사람이면 *ab + 탈격*, 수단이면 그냥 탈격. [E1D7](../ko/part1.md#e1d7) *quæ ab alio determinatur ad existendum* "다른 것에 의해 존재하도록 결정되는 (것)".

### 4.6 접속법이 나오는 곳

접속법은 "사실"이 아니라 가정·의도·종속의 분위기를 줍니다. 에티카에서 만나는 자리:

| 자리 | 예 |
|---|---|
| 관계절의 성격·목적 | *a quo formari debeat* "그것으로부터 형성되어야 하는" |
| *ut, ne, quominus* 절 | *ut effectus sequatur*, *ne ille potiatur* |
| *cum* + 접속법 | *cum substantia sit prior* "…이므로" |
| 간접의문 | *Quid animositas sit vel quid per ipsam intelligam* "용기가 무엇인지, 내가 그것으로 무엇을 이해하는지" ([E4P69s](../ko/part4.md#e4p69s)) |
| 양보 | *quamvis nesciremus* "우리가 몰랐다 해도" |
| 가정(현실에 반하는) | *Si homines liberi nascerentur, nullum boni et mali formarent conceptum* "만일 사람들이 자유롭게 태어난다면, 선악의 개념을 형성하지 않을 것이다" ([E4P68](../ko/part4.md#e4p68)) |

가정문 규칙: *si + 현재/미래 직설법*은 "…이면"(열린 조건), *si + 미완료 접속법, … 미완료 접속법*은 "…라면 …일 텐데"(현재 사실의 반대), *si + 과거완료 접속법*은 과거 사실의 반대.

### 4.7 분사와 탈격 절대

- **현재분사** *-ans, -ens*: *concomitante idea causæ externæ*에서 *concomitante*는 현재분사 탈격("…을 동반하는").
- **완료분사** *-tus, -sus*: *determinatus* "결정된", *productæ sunt* "산출되었다", *præditus* "갖춘".
- **탈격 절대**: 명사 + 분사가 탈격으로 짝을 이뤄 부사절을 만듭니다. 주문장의 주어와 따로 놉니다.

> [E3P13s](../ko/part3.md#e3p13s) *amor nihil aliud est quam lætitia **concomitante idea causæ externæ*** — "사랑은 외적 원인의 관념을 동반하는 기쁨 말고는 아무것도 아니다." (*idea causæ externæ concomitante*가 "외적 원인의 관념이 동반하면서")

> [TdIE §1](../tdie/ko/tdie.md#tdie1) *a quo solo reiectis ceteris omnibus ... **quo invento et acquisito*** — "다른 모든 것을 물리친 채", "그것을 발견하고 얻으면" (원인·조건을 나타낸다).

*hoc posito*(이것이 놓이면), *his positis*(이것들이 놓이면)도 같은 구조입니다.

### 4.8 동명사·동형사(gerundivum)

"…하는 것"에 해당하는 명사형입니다. 속격·여격·대격(*ad*)·탈격으로 변합니다.

- *agendi potentia* "행위 역량"(E3D3), *cogitandi potentia* "사유 역량".
- *ad existendum et operandum* "존재하고 작용하도록" ([E1D7](../ko/part1.md#e1d7)).
- *appetitum habuit ædificandi domum* "집을 지으려는 욕구를 가졌다".

*-ndum*으로 끝나고 **의무**의 뜻이 있으면 동형사: *demonstrandum* "증명되어야 할 것". *Q.E.D.*의 *demonstrandum*이 바로 그 형태입니다.

### 4.9 완료와 현재완료

*ostendimus*(우리는 보였다)는 완료 직설법이고, 증명에서 "이미 보인 것"을 가리킵니다. *dixi*(내가 말했다), *explicui*(내가 설명했다)도 같습니다. *sequitur*는 현재형이지만 "따라 나온다"는 일반적 진리를 말합니다.

## 5. 에티카의 문장 틀

### 5.1 정의

*Per X intelligo Y* — "X란 Y라고 나는 이해한다." 에티카의 정의 형식. *intelligo*는 1인칭 단수 현재입니다. *voco, appello*(…라 부른다)도 정의 동사. [E3D1](../ko/part3.md#e3d1) *Causam adæquatam appello eam cujus effectus potest ... percipi* "타당한 원인이란 …한 것이라고 나는 부른다."

### 5.2 공리·정리

주어(명사) + 동사 + 보어의 짧은 서술이 많습니다. 정리 첫머리에 *Si ...*(가정), *Quicquid ...*(전칭), *Unaquæque res ...*(각각), *Omnia ...*(모든) 등이 올 때가 많고, 이 말들이 문장 전체의 성격(조건적·전칭적)을 정합니다.

> [E1A1](../ko/part1.md#e1a1) *Omnia quæ sunt vel in se vel in alio sunt.* — "존재하는 모든 것은 자기 안에 있거나 다른 것 안에 있다." 관계절 *quæ sunt*가 *omnia*를 꾸미고, *vel ... vel*이 둘 중 선택, *sunt*가 문장 전체의 술어입니다.

### 5.3 증명의 상투구

| 라틴어 | 뜻 | 위치 |
|---|---|---|
| *Si negas* / *Si dicis* | 부정하는 사람은 | 귀류법의 시작 |
| *concipe, si fieri potest ...* | 가능하다면 …이라고 생각해 보라 | |
| *Ergo (per ...)* | 그러므로 (…에 의해) | 첫 귀결 |
| *Atqui hoc est absurdum* | 그런데 이것은 불합리하다 | 귀류의 모순 지점 |
| *ergo ... Q.E.D.* | 그러므로 …이다. 증명 끝 | 마무리 |
| *per propositionem præcedentem* | 앞의 정리에 의해 | |
| *per definitionem, per axioma* | 정의에 의해, 공리에 의해 | |
| *ut ostendimus / ut jam ostendi / ut jam dixi* | 우리가 보인 것처럼 / 내가 이미 보였듯이 / 내가 이미 말했듯이 | |
| *Hinc sequitur ...* | 이로부터 …가 따라 나온다 | 따름정리의 서두 |
| *vide propositionem X* | 정리 X를 보라 | 참조 |
| *Q.E.D.* | *quod erat demonstrandum* "이것이 증명되어야 할 것이었다" | 증명 끝(원문에는 약어 *Q.E.D.*로만 나오고 약 250번 쓰임) |

### 5.4 주석의 서두

주석(*Scholium*)은 대체로 논증이 아닌 설명·논쟁입니다. 첫머리가 *Hic ...*(여기서), *Quod ad ... attinet*(…에 관해서는), *Verum*(그러나), *Quare*(그러므로), *Sed*(그러나)로 시작하는 경우가 많습니다. 문장이 길어질수록 앞 문장과의 연결어를 먼저 찾으세요.

## 6. 문장 읽기 순서

긴 문장은 이 순서로 풉니다.

1. **동사를 모두 찾는다.** 주절 동사(보통 직설법)와 종속절 동사(접속법·부정사)를 나눕니다.
2. **접속사·관계사로 절의 경계를 긋는다.** *quod, qui, ut, cum, si, quia, nam, ...*.
3. **관계사의 선행사를 찾는다.** 성·수를 맞춰 보면 대개 바로 앞 명사입니다.
4. **격을 확인한다.** 주격이 주어, 대격이 목적어, 탈격은 수단·이유·행위자, 속격은 소유·"…의".
5. **명사와 수식어를 짝지운다.** 라틴어는 어순이 자유로워 형용사와 명사가 떨어져 있어도 격·성·수가 맞는 것끼리 한 덩어리입니다.
6. **번역한다.** 한국어는 동사가 맨 끝에 오므로, 라틴어 종속절은 앞에서 뒤로 끊어 읽은 뒤 순서를 뒤집어 옮깁니다.

### 연습

**연습 1.** [E3P6](../ko/part3.md#e3p6)과 [E3P7](../ko/part3.md#e3p7).

> *Unaquæque res quantum in se est, in suo esse perseverare conatur.*

*Unaquæque res*(주어, "각각의 사물은") / *quantum in se est*("자신 안에 있는 만큼", 삽입절) / *in suo esse*("자기 존재 안에", *esse*는 명사처럼 쓰인 부정사) / *perseverare*("머무르다", 부정사) / *conatur*(탈형동사, "노력한다", 주절 동사). *conari + 부정사* = "…하려고 노력하다". 번역: "각각의 사물은 자신 안에 있는 한에서 자기 존재 안에 머무르려고 노력한다."

> *Conatus quo unaquæque res in suo esse perseverare conatur, nihil est præter ipsius rei actualem essentiam.*

*Conatus quo ... conatur*: *quo*는 선행사 *Conatus*(남성 단수)를 받는 탈격(수단: "그것으로 …노력하는"). 주절 *nihil est præter ...*는 3.3의 "…말고는 아무것도 아니다". *ipsius rei*는 "그 사물 자체의". 번역: "각 사물이 자기 존재 안에 머무르려고 노력하는 그 코나투스는 그 사물의 현실적 본질 말고는 아무것도 아니다."

**연습 2.** [E4P37](../ko/part4.md#e4p37).

> *Bonum quod unusquisque qui sectatur virtutem, sibi appetit, reliquis hominibus etiam cupiet et eo magis quo majorem Dei habuerit cognitionem.*

- 주절 동사: *cupiet*(미래 3인칭 단수, "욕망할 것이다"). 주어는 *unusquisque qui sectatur virtutem*("덕을 추구하는 각자"), 목적어는 *Bonum quod ... sibi appetit*("그가 자기를 위해 추구하는 선"), 간접목적어는 *reliquis hominibus*("다른 사람들에게"). 목적어가 문장 맨 앞으로 나와 있는 것이 어순의 함정입니다.
- *etiam* "…도". *eo magis quo ...* "…할수록 더욱".
- *habuerit*: *habere*의 미래완료 3인칭. 한국어는 "더 큰 인식을 갖게 될수록".

번역: "덕을 추구하는 사람이 자기를 위해 추구하는 선을, 그는 다른 사람들에게도 욕망할 것이며, 그가 신에 대해 더 큰 인식을 가질수록 더욱 그러할 것이다."

**연습 3.** [E5P42](../ko/part5.md#e5p42).

> *Beatitudo non est virtutis præmium sed ipsa virtus nec eadem gaudemus quia libidines coercemus sed contra quia eadem gaudemus, ideo libidines coercere possumus.*

- *non est ... sed ipsa virtus*: "…가 아니라 덕 자체이다". *ipsa*가 강조.
- *nec eadem gaudemus quia libidines coercemus*: *nec* = "그리고 …않다". *eadem*은 *beatitudine*를 받는 여성 단수 탈격(*gaudere*는 탈격을 지배). "우리가 욕정을 억제하기 때문에 그것을 누리는 것이 아니라".
- *sed contra quia eadem gaudemus, **ideo** libidines coercere possumus*: *quia ... ideo ...* 짝. "반대로 우리가 그것을 누리기 때문에, 그래서 욕정을 억제할 수 있다."

번역: "지복은 덕의 보상이 아니라 덕 자체이다. 우리가 욕정을 억제하기 때문에 지복을 누리는 것이 아니라, 반대로 지복을 누리기 때문에 욕정을 억제할 수 있다."

**연습 4.** [E1P11d](../ko/part1.md#e1p11d) (귀류법 한 편).

> *Si negas, concipe si fieri potest, Deum non existere. Ergo (per axioma 7) ejus essentia non involvit existentiam. Atqui hoc (per propositionem 7) est absurdum : ergo Deus necessario existit. Q.E.D.*

*Si negas* "(네가) 부정한다면" → 명령 *concipe* "생각해 보라" → 대격+부정사 *Deum non existere* → *Ergo ... non involvit* "그렇다면 (신의 본질은) 포함하지 않는다" → *Atqui ... absurdum* "그런데 이는 불합리하다" → *ergo ... necessario existit*. 접속사만 따라가도 증명의 구조가 읽힙니다.

**연습 5.** [E3D3](../ko/part3.md#e3d3) 중 둘째 문장.

> *Si itaque alicujus harum affectionum adæquata possimus esse causa, tum per affectum actionem intelligo, alias passionem.*

*Si ... possimus*(접속법 현재, "…할 수 있다면") / *alicujus harum affectionum*(*aliquis*의 속격 + *hic*의 속격 복수: "이 촉발들 중 어떤 것의") / *adæquata ... causa*(*adæquata*는 *causa*와 떨어져 있지만 같은 여성 단수 주격이라 한 덩어리) / *tum ... intelligo*("그럴 때 나는 …로 이해한다") / *alias*("그렇지 않을 때는", *alias passionem*은 동사 *intelligo*가 생략). 번역: "그러므로 우리가 이 촉발들 가운데 어떤 것의 타당한 원인일 수 있다면, 그때 나는 정동을 능동으로, 그렇지 않을 때는 수동으로 이해한다."

**연습 6.** 『신학정치론』 서문의 첫 문장([TTP 0.1](../ttp/ko/ch00.md#ttp0p1)).

> *Si homines res omnes suas certo consilio regere possent, vel si fortuna ipsis prospera semper foret, nulla superstitione tenerentur.*

*Si ... possent, vel si ... foret, ... tenerentur*: 접속법 미완료 셋이 모두 나오므로 **현재 사실에 반하는 가정**("…라면 …일 텐데")입니다. 사람들은 실제로는 그렇지 못하다는 암시. *certo consilio*는 탈격(수단), *nulla superstitione*는 탈격(수단: "어떤 미신에도"), *tenerentur*는 "사로잡힐 텐데"(수동). 번역: "사람들이 자기 모든 일을 확실한 계획으로 다스릴 수 있다면, 또는 운이 언제나 그들에게 호의적이라면, 어떤 미신에도 사로잡히지 않을 것이다."

**연습 7.** 『지성개선론』 §1의 첫 부분([TdIE §1](../tdie/ko/tdie.md#tdie1)).

> *Postquam me experientia docuit, omnia, quae in communi vita frequenter occurrunt, vana et futilia esse; ...*

*Postquam* "…한 후에"(+완료 직설법) / *me experientia docuit* "경험이 나를 가르쳤다"(주어 *experientia*, 목적어 *me*) / 가르친 내용은 **대격+부정사**: *omnia ... vana et futilia **esse*** "모든 것이 헛되고 부질없다고". *quae in communi vita frequenter occurrunt*는 *omnia*를 꾸미는 관계절("일상 삶에서 흔히 마주치는"). 번역: "경험은 내게, 일상 삶에서 흔히 마주치는 모든 것이 헛되고 부질없음을 가르쳐 주었다."

## 7. 자주 틀리는 것 정리

- *quod*를 무조건 "~것"으로 옮기지 말고 **관계대명사인지 접속사인지** 먼저 구분.
- *sive*가 짝 없이 명사 사이에 있으면 "곧", *sive ... sive*이면 "…이든 …이든".
- *quæ*가 **복수 중성**일 수도 있다: *omnia quæ sunt*의 *quæ*는 "존재하는 (모든) 것들"로 복수 중성 주격.
- *cum*이 탈격 앞이면 "함께", 절을 이끌면 "…때·…므로".
- *ut*이 직설법이면 "…처럼", 접속법이면 "…하도록·하게".
- *eo, ea, id*는 *is*의 변화이고, *eadem, eandem, eodem*은 *idem*의 변화이다.
- *-ur*로 끝나는 동사가 능동 뜻일 수 있다(탈형동사).
- 부정사가 주절의 목적어일 때 그 **주어는 대격**이다.
- *adeo, hinc, itaque, ergo, quare*는 모두 "그러므로"이지만 위치와 강도가 다르다. 증명에서는 앞 문장을 받아 결론을 내는 자리에 놓입니다.
- *per*는 정의에서 "…라는 말로", 증명에서 "…에 의해".

다음 단계: 빈출 어휘는 [라틴어 독해 2: 빈출 어휘](latin-vocab.md)에서 계속합니다.
