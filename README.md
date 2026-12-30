# IGP Patient Communication

매주 한 주제씩 임상 영어 대화를 익히는 반응형 스터디 사이트.

- [기존 전체 학습 사이트](https://willow-baek.github.io/igp-patient-communication/)
- [최신 대화문 기준 원본 — Google Docs](https://docs.google.com/document/d/12ICQDlhwW27aswKXWDUX8OxQ6GnuPGyWQXOxxTHngME/edit): 주차 추가·수정과 음성 생성용 대본 작성 전에 해당 주차 Day 2의 최신 내용을 직접 확인한다.
- [학습·운영 원칙 및 주차 추가 절차](STUDY_PRINCIPLES.md)
- [이후 작업자를 위한 지침](AGENTS.md)
- 학습 방향: `PRODUCT.md` / 화면 기준: `DESIGN.md`

## 부트캠프 안내 페이지

[공개 부트캠프 안내](https://willow-baek.github.io/igp-patient-communication/bootcamp.html)는 `docs/bootcamp.html`에서 제공한다. 상단 초대 영역에는 참여 신청 안내만 둔다. 바로 아래에 ‘온라인 스피킹 세션’, 같은 형식의 ‘이번 주 대화문 연습하기’ 행을 순서대로 배치한다. 연습 버튼 이름은 ‘지금 바로 연습하기’이며, 모든 학습 링크는 `docs/free-weeks.json`의 마지막 공개 주차 id를 사용해 `free-speaking-session.html#주차id`로 연결한다. 신청은 공식 인스타그램 `@igpkorea` 모집 게시물의 참여 미션을 따른다. 기존 전체·무료 학습 페이지와 대본·오디오는 유지한다.

확정 일정은 **2026년 11월 18일 수요일 시작, 매주 수요일 한국 시간 저녁 8시(Asia/Seoul)**다. 환자·고객과 전문가 역할을 번갈아 맡는 2인 1조 역할극이며, 카메라·마이크 사용, 역할극, 사전 미션 참여가 필수다.

매회 사용자가 보내는 Zoom 링크는 `docs/bootcamp-session.json`의 `zoomUrl`에 교체한다. `sessionLabel`은 선택적인 회차 안내다. Zoom 링크 등록 여부와 관계없이 브라우저의 현재 시각과 한국 시간 수요일 20시를 기준으로 일·시·분·초 카운트다운을 계속 표시한다. 입장 버튼이 활성화되어도 그 바로 아래에서 초 단위로 갱신한다. 열린 페이지의 목표 시각에 도달하면 0을 유지하며 입장 가능 여부에 맞게 안내하고, 시작 후 새로 방문하면 다음 수요일을 목표로 한다. `docs/bootcamp-time.mjs`의 계산은 기기 시간대와 무관하다. 설정은 30초마다, 숨겨진 탭이 다시 보일 때 갱신해 새로고침 없이 입장 버튼을 표시하며 타이머는 그 바로 아래에서 계속 갱신한다. `zoomUrl`을 비우면 입장 버튼만 비활성화하고 카운트다운은 계속 표시한다. 실제 링크의 암호 등 전체 쿼리 매개변수를 보존하고, 교체할 때마다 배포 성공과 공개 페이지 입장 링크를 확인한다. 링크를 만들거나 외부 자동 실행 일정을 등록하지 않는다.

## 무료 공개 페이지

[무료 공개 링크](https://willow-baek.github.io/igp-patient-communication/free-speaking-session.html)는 현재 Week 1·2·3·4·5·6을 표시한다. 무료 Week 2·3·4·5·6은 각각 전체 페이지의 Week 3·4·5·6·2 자료를 사용한다. 기존 전체 학습 페이지는 모든 주차를 유지한다. 두 페이지는 `docs/weeks.json`의 대본·오디오와 같은 화면·재생·나눠 연습 기능을 사용하며, 자료를 복사하지 않는다. 같은 브라우저의 설정·복습 기록과 운영자 집계 제외 설정도 공유한다.

무료 페이지는 대화 연습·패턴 쉐도잉·패턴 암기 중 해당 주차에 자료가 있는 탭만 제공한다. 통증 표현·운동 지도 연습 등 별도 워크북은 정식 페이지에서만 표시한다. 무료 Week 1·2는 대화 연습, Week 3은 대화 연습과 패턴 쉐도잉, Week 4·5는 세 가지 모두 제공하며 Week 6은 대화 연습을 제공한다.

무료 공개 주차는 `docs/free-weeks.json`의 `publishedWeekIds`에서 관리한다. 공개할 원본 주차 id를 목록에 추가한다. 무료 화면에 다른 주차 이름을 표시하려면 `displayLabels`에 원본 id와 표시 이름을 지정한다. 무료 Week 2·3·4·5·6의 링크는 각각 `free-speaking-session.html#week-03`, `free-speaking-session.html#week-04`, `free-speaking-session.html#week-05`, `free-speaking-session.html#week-06`, `free-speaking-session.html#week-02`이다. 이전 무료 Week 6 링크 `#week-07`은 `#week-02`로 이동한다. 새 자료를 원본에 추가하는 것만으로 무료 페이지에 자동 공개되지는 않는다. 공개하지 않은 주차의 해시로 접속해도 첫 공개 주차로 이동한다. 이 설정은 공개 사이트의 표시 범위를 정한다. `free-speaking-session.html`에만 참여자 공통 비밀번호를 확인하는 편의용 입장 화면을 제공한다. 서버 인증은 아니며 기존 전체 페이지와 정적 자료·오디오는 계속 공개되어 직접 접근할 수 있다.

입장 전에는 학습 화면을 숨기고 학습 데이터를 불러오지 않는다. 올바른 비밀번호를 입력하면 같은 공유 앱을 실행한다. `docs/free-access.json`에는 평문 비밀번호 대신 `salt`, SHA-256 `digest`, `version`을 저장한다. 브라우저는 `version:digest` 확인값을 localStorage에 기억하며 설정 교체 또는 사이트 데이터 삭제 시 다시 입력한다. 저장이 차단되어도 현재 페이지에는 입장할 수 있지만 재방문 시 다시 입력한다. 비밀번호 변경은 새 salt·digest·version으로 설정을 교체하며 문서에 평문을 기록하지 않는다.

매주 새 주차 학습 자료를 무료 페이지에 공개하는 배포에서만 공통 비밀번호를 바꾼다. 기존 주차의 콘텐츠 수정, 기능 개선, 오류 수정 배포에는 현재 비밀번호를 유지한다. 새 비밀번호는 해당 주차 라이브의 한국 날짜를 월·일 네 자리(MMDD)로 사용한다. 배포 후 새 비밀번호로 공개 페이지 입장을 확인하고 사용자에게 안내한다.

Free Speaking Session 페이지 `docs/free-speaking-session.html`은 `docs/index.html`에서 생성한다. 같은 생성기가 기존 `free.html`을 검색 매개변수와 주차 주소를 보존하는 이동 페이지로 만든다. 화면을 수정한 뒤 로컬 미리보기 전 `node tools/build-free-page.mjs`를 실행한다. 배포 워크플로도 같은 명령으로 무료 페이지를 갱신하므로 두 화면을 따로 편집하지 않는다. 생성기는 입장 화면·스타일과 `free-entry.mjs`를 삽입하고 원본의 공유 앱 버전을 `data-study-app`에 보존한다.

## 홈 화면에 추가

iOS Safari와 Android Chrome에서 각각의 학습 페이지를 홈 화면에 추가할 수 있다. 정식 페이지는 `IGP`, 무료 페이지는 `IGP Free`를 짧은 앱 이름으로 사용한다. 두 아이콘 모두 딥그린 바탕에 IGP 글자를 사용하며 무료 아이콘에만 FREE 리본을 표시한다. iOS용 180px 아이콘은 각 HTML에, Android용 192px·512px 아이콘과 시작 주소는 별도 웹 앱 매니페스트에 연결한다.

## Week 4·5 패턴 쉐도잉

전체 앱의 Week 4·5와 무료 앱의 Week 3·4에서 `대화 연습 / 패턴 쉐도잉` 두 탭을 제공한다. 기본은 대화이며 왼쪽 목록은 주차 선택만 담당한다. Week 4의 `docs/weeks.json` 원본과 기존 v7 구분을 보존한다. 두 앱은 `docs/week-04-study.json`을 추가로 읽어 대본 버전·원본 말풍선 일치를 검사하고 해당 주차의 대화를 교체한다. 설정이 없거나 낡았거나 로딩이 실패하면 6초 안에 기존 20개 말풍선으로 복귀하며 쉐도잉은 표시하지 않는다.

시험 대화는 영어 원문을 바꾸지 않고 7개의 여러 문장 환자 발화를 문장별로 나눠 27개 말풍선으로 표시한다. 한국어도 같은 문장 경계를 따른다. 정상 재생·일시정지·이어 듣기·전체 듣기는 각 문장에 맞는다. 나눠 연습은 24개 말풍선에 제공하며 짧은 완성 문장 3개는 일반 재생을 사용한다. v7 수동 구분을 유지하되 마침표를 가로지르던 `over the last few weeks. Initially, ...` 한 구간만 경계에서 나눈다. 기존 앱의 시험 버전은 이 문장 경계를 우선한다. 영어의 고정 패턴 구조를 기본 볼드로 표시하고 한국어에는 적용하지 않는다. 나눠 연습 중에는 구간 강조가 우선하며 닫으면 볼드를 복원한다.

Week 4는 Sally의 워크북 6개 패턴·18개 예문을 점수·입력·채점 없는 패턴 쉐도잉으로 구성한다. 한 라운드의 예문을 중복 없이 무작위로 섞어 문장 전체 음성→따라 말할 시간→다음 예문으로 진행한다. 실제 음성 길이와 문장 단어 수를 반영해 따라 말할 시간을 확보한다. 18개 뒤에는 끝나며 다시 섞기는 사용자가 직접 시작한다. 멈추기·이 문장 다시·다음 문장을 제공한다. 멈춘 뒤 시작하면 현재 문장 처음부터 재생한다. 탭·주차 이동, 브라우저 탭 숨김·페이지 종료 시 재생과 타이머를 중단한다.

Week 5는 제공된 워크북의 4개 패턴·12개 예문을 같은 방식으로 연습한다. `docs/week-05-study.json`이 대본 버전과 강조 대상 말풍선을 확인한 뒤 5개 영어 말풍선에 워크북의 고정 표현을 굵게 표시한다. 대화문 24개, ElevenLabs 음성, 나눠 연습 38개 구간은 공유 원본을 사용한다.

무료 Week 4(전체 앱 Week 5)의 예문 12개는 ElevenLabs의 호주 영어 Rachel 녹음을 사용한다. 영어 문장을 바로 표시하고, 재생에 맞춰 글자에 녹색이 차오른다. 나눠 연습하는 예문은 막대 1개·2개·3개로 문장 전체·두 구절·세 구절을 고른다. 두 절 이상인 예문에는 짧게 들리는 경우에도 분할을 제공한다. 한 구절 예문은 문장 전체를 재생한다. 패턴 쉐도잉 탭에 처음 들어갈 때 실제 화면 캡처로 구절 나누기·눌러 듣기·이어 붙이기를 한 장씩 안내한다. 스와이프 또는 이전·다음 버튼으로 넘기며, 오른쪽 위 물음표로 다시 열 수 있다. 조작은 이전 예문·앞 구절 붙이기·다시 듣기·뒤 구절 붙이기·다음 예문 순서의 고정된 다섯 아이콘으로 제공한다. 사용할 수 없는 버튼은 옅게 표시한다. 재생 중에는 귀와 한 글자씩 차오르는 녹색을 표시한다. 음성이 끝나면 입으로 바뀌고 같은 구간의 처음부터 녹음 속도에 맞춰 갈색이 차오른다. 두 상태에서 가운데 아이콘이나 영어를 누르면 다시 들을 수 있다. 다음 버튼을 누를 때 이번 무작위 순서대로 이동한다. 한국어 뜻은 ‘뜻과 패턴’에서 확인한다.

`docs/week-05-study.json`이 예문별 청크·원문·시작과 끝·단어 시간을 관리한다. 글자 색은 원본의 단어 타임스탬프를 따르고, 청크 재생은 따로 검토한 시작·끝 경계를 쓴다. 기본은 실제 호흡과 의미가 살아 있는 큰 구간이다. 잘게 쪼개기에서도 붙어 발음되는 소리를 안전하게 나눌 수 없으면 묶어 두며, 짧은 한 구절 예문은 문장 전체를 연습한다. Rachel 원본은 `docs/audio/week-05/shadow-rachel-v1/examples.mp3`에 보존한다. 예문별 대본을 ASR과 대조하고 무음 구간을 확인해 다른 예문이 섞이지 않게 했다.

무료 Week 4(전체 앱 Week 5)의 세 번째 탭 ‘패턴 암기’의 맨 아래에는 English·Blanks·Korean·Hidden을 가운데 한 줄로 둔다. 가운데 재생·예문 이동 아이콘은 쉐도잉과 같고 구절 연결 버튼은 옅은 비활성 상태로 표시한다. 첫 탭 진입에는 네 모드를 실제 화면과 함께 한 장씩 안내하며 오른쪽 위 물음표로 다시 열 수 있다. English는 영어만 표시하며 Korean에서는 한국어 뜻을 더 큰 글씨로 문장 영역의 가운데에 표시한다. English와 Blanks에서 Rachel 음성의 단어 시간에 맞춰 녹색이 차오르고, 음성이 끝나면 첫 단어부터 같은 속도로 갈색이 차오른다. Blanks는 밑줄에 색을 입히며 정답을 가린 상태로 유지한다. Korean·Hidden은 선택한 표시 방식으로 회상 연습을 이어간다. 탭을 옮기거나 브라우저 탭을 숨기면 재생과 색 진행이 멈춘다. 모든 주차의 패턴 암기에서는 가운데 버튼을 눌러야 예문이 재생된다. 문제 이동·다시 섞기·표시 모드 변경 시 이전 음성을 멈추고 새 문제는 소리 없이 표시한다.

전체 앱 Week 4(무료 Week 3)의 표시 방식은 문장전체 / 빈칸 / 한국어 / 가리기다. 빈칸은 영어 패턴의 일부만 가리고 재료 단어는 유지한다. 한국어는 영어를 숨기고, 가리기는 영어·한국어 모두 숨긴다. 표시 방식은 수동 선택이며 예문마다 자동으로 4단계를 반복하지 않는다. 패턴 설명은 접힌 영역으로 둔다. 새로고침하면 진행을 초기화한다.

전체 앱 Week 4(무료 Week 3)의 예문은 기기의 영어 SpeechSynthesis를 사용한다(2026-11-22 사용자 선택). 호주→영국→미국→그 외 영어 순서로 기기 음성을 고르고 원래 대화의 ElevenLabs 음성은 유지한다. 기기 예문 음성은 `docs/shadow-voice.mjs`, 공통 진행은 `docs/shadow-session.mjs`에서 처리한다. 마이크·음성 인식·타이핑·자동 채점은 사용하지 않는다. 음성 재생이 실패하면 현재 예문을 유지하고 다시 시도하도록 안내하며 건너뛰지 않는다. 문제 1-2의 원본 정답표 `neck pain` 오류는 사용자 승인으로 `knee pain after your run`을 사용한다.

재현: 기존 v7 빌드 뒤 `python tools/build-week-04-study.py`. `tools/week-04-workbook-patterns.json`이 교재 내용이며 원본 주차 JSON을 수정하지 않는다. 기존 문장별 음성을 재사용하고 환자 원본의 19.495초 쉼에서 새 경계를 만들었다. 새 파일 5개는 `sentence-study-2026-11-22-v1/`, 경계·해시·ASR 기록은 `tools/week-04-sentence-study-audio.json`이다. 새 파일 5개 ASR 문구가 모두 일치했으며 직접 청취 검수는 별도다. 오디오 생성 시 게인·무음·페이드·조각 이어 붙이기는 추가하지 않는다.

## Week 7 운동 지도 연습

전체 앱의 Week 7에서 **대화 연습 / 운동 지도 연습**을 오갈 수 있다. Sally의 표현북에서 Glute Bridge, Heel Raise, Forward Lunge, Push-up을 골라 두 컷 그림을 보고 환자에게 세 문장을 이어 말한다. 운동을 열면 힌트는 기본으로 숨겨져 있고, **Show Hints**를 눌러 한국어 힌트를 본다. 각 말하기 단계의 제목을 누르면 영어 빈칸 패턴이 펼쳐진다. 패턴을 누르면 그 자리에서 문장이 완성되고, 다시 누르면 빈칸으로 돌아간다. **Hide Hints**를 누르면 한국어 힌트와 영어 패턴을 가리고 답안 표시를 초기화한다. 같은 버튼의 **Show Hints**를 누르면 힌트가 다시 열린다.

표현과 연습 문장은 `docs/exercise-speaking.mjs`, ImageGen으로 생성한 두 컷 그림은 `docs/images/week-07/`에 있다. 대화와 재생 기능은 공유 주차 자료를 사용한다. 무료 공개 주차는 `docs/free-weeks.json`에서 관리한다.

## 정식 Week 6·7·8 패턴 쉐도잉·암기

정식 Week 8 쉐도잉은 `startWithChunks` 설정으로 두 조각부터 표시한다. 구절을 선택하지 않으면 가운데 버튼으로 문장 전체를 듣는다. 같은 막대를 다시 누르면 선택이 풀린다. 17개 중 7개는 2·3·4조각, 9개는 2·3조각, 한 문장은 2조각으로 연습한다. 4조각 예문의 `chunks.middle`은 3조각 단계다. 대화 연습은 `tools/week-08-practice-beginners-v2.json`을 사용해 20문장을 68구간으로 나눈다. 재현 명령은 `python tools/build-practice-audio.py tools/week-08-practice-beginners-v2.json`이다.

정식 Week 6·7·8과 무료 Week 5의 패턴 암기 Blanks는 통암기 문장까지 모든 예문에서 영어 단서와 한국어 뜻을 함께 보여준다. `recallBlanks`에 문장 순서대로 적은 핵심 표현을 단어별 밑줄로 가린다. 각 밑줄은 해당 단어의 녹음 시간에 맞춰 색이 차오른다. `blanks`는 기존의 바꿔 말할 구절 구분을 보존하며 `recallBlanks`가 없는 주차에는 기존 방식으로 적용한다.

정식 Week 8은 제공받은 대화 32문장을 유지하며 `docs/week-08-study.json`에서 바꿔 말하기 4개 패턴의 예문 12개와 통암기 문장 5개를 제공한다. 기존 Rachel 대화 녹음 7개를 재사용한다. Google Docs Day 2 연습 질문 3개와 변형 예문 7개는 `docs/audio/week-08/shadow-rachel-v1/`에 Rachel 원본과 음량을 맞춘 재생 파일로 보관한다.

`docs/week-07-study.json`은 Sally의 표현북과 확정 대화에서 고른 운동 지도 예문 14개를 담는다. 같은 패턴에 운동 이름·자세·근육을 바꿔 넣는다. Blanks에서는 운동 이름이나 신체 부위를 남기고 제안·지시·확인 표현을 가린다. 듣기와 따라 말하기에는 기존 노래방 효과를 사용한다. 기존 Rachel 대화 음성 6개를 재사용하고, 새 변형 8개만 ElevenLabs에서 생성했다. 재생 구간의 ASR 검증은 직접 청취 검수와 구분한다.

`docs/week-06-study.json`은 환자의 걱정에 공감하기, 복귀하고 싶은 활동 묻기, 활동에 따른 반응 살피기, 통째로 외울 응답을 합쳐 9개 예문을 제공한다. 기존 Rachel 대화 음성 5개를 재사용하고 새로운 상황의 4개만 ElevenLabs에서 생성했다. 기존 통증 표현 탭은 별도로 제공한다.

새 회차의 패턴 연습은 `docs/weeks.json`에서 해당 주차에 `"patternStudy": true`를 지정하고 같은 대본 버전의 `docs/week-NN-study.json`을 추가한다. 예문의 `blanks`에는 바꿔 말하는 구절을 순서대로 적고, 통째로 외우는 문장은 빈 배열을 쓴다. 패턴 암기용 `recallBlanks`에는 통암기 문장까지 핵심 표현을 따로 지정한다. 기본 녹음은 `recordingUrl`을 사용하며 기존 음성을 재사용할 예문은 `recording.url`에 파일 경로를 지정한다. 각 예문의 단어 시간과 검토한 구절 경계를 넣으면 기존 탭과 재생 조작을 공유한다.

## 현재 동작

상단 왼쪽 목록 아이콘으로 주차 목록을 접거나 펼친다. 접기 상태는 브라우저에 기억하며 모바일에서 목록을 접어도 현재 주차를 표시한다. 상단 물음표로 이용 안내를, 학습 제목 옆 화살표로 오늘의 상황을 펼친다. 왼쪽 소개 문구와 하단 장식 문구는 표시하지 않는다. 피지오는 밝은 배경·차분한 역할 이름, 환자는 조금 진한 그린 배경·진한 녹색 이름으로 구분한다.

- Eng: 영어를 보며 쉐도잉. Kor: 한국어를 보고 영어 떠올리기. Blind: 빈 말풍선을 누르면 한국어, 다음에는 영어.
- 모든 모드에서 말풍선마다 클릭해 언어를 전환한다. 반대 언어는 진한 초록색과 짧은 페이드로 표시한다.
- 피지오 여성·남성 음성을 선택해도 환자의 보이스는 고정된다.
- 말풍선 옆 재생 버튼은 해당 말풍선과 배경색을 맞춘다. 환자·피지오·반대 언어·호버 상태에 같은 색을 사용한다.
- 각 말풍선 옆 버튼은 재생 → 일시정지 → 멈춘 위치에서 이어 듣기로 전환한다. 다른 대사·주차·보이스·언어 모드 전환이나 전체 듣기 시작 시 이전 위치를 해제한다. 전체 듣기↔정지는 기존 단일 버튼을 유지한다. 자동 반복과 별도 정지 버튼은 없다.
- 속도 선택은 문장별·전체 재생과 재생 중 변경에 적용되며, 다음 대사나 주차·보이스·언어 모드 전환 뒤에도 유지된다.
- Gap은 전체 듣기의 문장 사이에 따라 말할 시간을 주는 체크박스다. 원본 오디오의 끝 여백과 별개다.
- 무료·정식 페이지 모두 전체 듣기는 대화 제목 오른쪽에 둔다. Gap은 성별과 속도 사이에 있으며 모바일에서도 언어·성별·Gap·속도를 한 줄로 표시한다.
- 각 주차에서 나눠 연습 자료가 있는 긴 말풍선은 마우스 더블클릭, 터치·펜 입력은 550ms 길게 누르면 아래에 나눠 연습 영역이 열린다. 짧은 클릭은 한영 전환이며, 스크롤·포인터 취소는 길게 누르기를 취소한다. 키보드는 Shift+Enter, 닫기는 Escape도 지원한다.
- 연습 중에는 기존 말풍선의 영어 원문에서 현재 구간만 강조한다. 연결 단계에서는 강조 범위가 넓어지며, 중복 문장·진행 숫자는 표시하지 않는다. 아래에는 아이콘 조작부만 둔다. 닫으면 원래 한영·Blind 표시로 돌아오며, 아이콘에는 접근 가능한 이름을 유지한다.
- 추천 구간별 연습 → 앞 구간부터 점진적으로 연결 → 전체 발화 순서다. 한 번에 하나만 열리며 단계 이동은 수동이다. 남녀·환자 음성과 속도 설정을 함께 사용한다. 단어 자유 선택·자동 반복은 제공하지 않는다.
- 복습 완료는 브라우저에 저장된다.

Week 2에는 목표 정하기 대본을 등록했다. 원문은 `W2/W2_script.md`에 보존하며, 피지오 남녀 음성과 환자 고정 음성을 14개 말풍선에 연결했다. 원본은 `docs/audio/week-02/original/`, 현재 조각은 `2026-10-31-v1/`에 보존한다. 분할 경계와 ASR 대조는 `tools/week-02-audio-*.json`에 기록했으며 직접 청취 검수는 별도다. 빈 주차에서는 재생 조절과 복습 완료를 표시하지 않는다.

Week 3에는 허리 통증 문진 대본을 추가했다. 제공된 영어 원문은 `W3/W3_script.md`에 보존하고, 18개 말풍선에 피지오 여성 Rachel·남성 Australian Neutral과 환자 John C 음성을 연결했다. 11개 말풍선에는 나눠 연습을 제공한다. 원본과 남성 한 문장의 재생성 파일은 `docs/audio/week-03/original/`, 일반 재생은 `2026-11-09-v1/`, 나눠 연습은 `practice-2026-11-09-v1/`에 있다. 경계·음성 인식 대조는 `tools/week-03-*.json`에 기록한다. ASR 검증은 직접 청취 검수와 구분한다.

Week 4에는 기존 Google Docs 원본 [IGP Patient Communication_v1](https://docs.google.com/document/d/12ICQDlhwW27aswKXWDUX8OxQ6GnuPGyWQXOxxTHngME/edit)의 Day 2 Patient History Dialogue를 등록했다. 영어 원문과 출처는 `W4/W4_script.md`에 보존하며, 2026-11-16 리더 수정본의 19개 발화를 유지한다. 마지막 치료사 발화만 녹음의 문장 사이 쉼에 맞춰 둘로 나눠 20개 말풍선으로 표시한다. 치료사·환자별 생성용 원문은 `W4/W4_physio_script.txt`, `W4/W4_patient_script.txt`, 초기 대본은 `W4/history/2026-11-16-initial/`에 있다.

피지오 여성 Rachel·남성 Australian Neutral, 환자 John C를 기존 보이스·설정 및 Eleven Multilingual v2로 생성했다. 다운로드 원본은 `W4/W4_PT_female.mp3`, `W4/W4_PT_male.mp3`, `W4/W4_pt.mp3`와 `docs/audio/week-04/original/`에 해시를 대조해 보존한다. 일반 재생은 `2026-11-16-v1/`, 여성 보정본은 `volume-balanced-2026-11-16/`, 나눠 연습은 현재 사용자 지정 구분으로 20개 말풍선 모두에 제공한다. 기존 구간은 `practice-2026-11-16-v1/`, 누락된 환자 문장은 `practice-patient-first-2026-11-16-v3/`, 더 짧게 나눈 최신 구간은 `practice-shorter-2026-11-16-v4/`에 있다. 여성은 처음 남성 대사 LUFS 중앙값에 맞춰 +8.43dB 보정했고, 사용자 청취 피드백으로 2dB 더 높였다(원본 대비 총 +10.43dB). 현재 파일은 `volume-up-2026-11-16-v2/` 아래에 있으며 일반·전체 원본 참조·나눠 연습에 동일하게 적용했다. 나눠 연습은 원본의 의미 단위 중 실제 파형에서 안정적인 쉼이 확인된 구간만 제공한다. 합성 무음·페이드·조각 이어 붙이기는 하지 않는다.

재현 순서: `python tools/build-week-04-audio.py` → `python tools/balance-female-audio.py tools/female-volume-balance-2026-11-16-week-04.json` → `python tools/build-practice-audio.py tools/week-04-practice-boundaries.json` → `python tools/balance-female-audio.py tools/female-volume-week-04-2026-11-16-v2.json` → `python tools/build-week-04-first-sentence-practice.py` → `python tools/build-week-04-shorter-practice.py` → `python tools/build-week-04-incident-tail.py` → `python tools/build-week-04-patient-manual-practice.py` → `python tools/build-week-04-all-manual-practice.py`. `imageio-ffmpeg`가 필요하다. 원본·단어 시간 정보·파형 경계는 `tools/week-04-audio-boundaries.json`, 나눠 연습 계획은 `tools/week-04-practice-boundaries.json`, ASR 대조는 `tools/week-04-audio-verification.json`에 기록한다. 현재 연결 기준은 `docs/weeks.json`이며 ASR 검증은 사람의 직접 청취 검수와 구분한다.

Week 5에는 Google Docs Day 2의 *Explaining Your Clinical Impression* 2026-11-24 개정본을 등록했다. 영어 원문은 `W5/W5_script.md`, 역할별 생성 대본은 `W5/W5_physio_script.txt`와 `W5/W5_patient_script.txt`에 있다. 16개 발화를 24개 한영 말풍선으로 표시한다. 피지오 여성 Rachel·남성 Australian Neutral과 환자 John C의 대사별 재생 및 전체 듣기를 제공한다.

Eleven Multilingual v2로 생성한 원본 MP3 세 개는 `W5/`와 `docs/audio/week-05/original/`에 보존한다. 일반 재생은 원본에서 합성 무음이나 페이드 없이 추출한 `docs/audio/week-05/2026-11-24-v1/`의 40개 클립을 사용한다. 여성 음성은 피지오 남녀 클립의 대표 음량 차이를 기준으로 +9.10dB 보정했고, 같은 게인을 여성 전체 참조에도 적용했다. 원본 해시, 클립 경계와 음량은 `W5/audio-source-manifest.json`에 기록한다. Free 플랜에서 생성한 비상업용 스터디 음성의 출처는 Week 5 제목에 표시한다.

Week 5의 13개 말풍선에 38개 구간으로 나눠 연습을 제공한다. PC에서는 더블클릭, 모바일에서는 길게 눌러 연다. 한 말풍선에 문장이 여러 개면 첫 문장부터 재생하고 문장별로 누적 연습을 다시 시작한다. 원본의 의미 단위와 발화 사이의 소리 변화를 확인해 6개 말풍선의 구간을 더 짧게 나눴다. 3개 원본에서 연습 구간을 연속으로 추출하며 여성은 일반 재생과 같은 +9.10dB를 적용한다. 초기 경계는 `tools/week-05-practice-boundaries.json`, 최신 경계와 이전 구간 참조는 `tools/week-05-practice-rhythm-v2.json`에 있다. 재현은 `python tools/build-practice-audio.py tools/week-05-practice-boundaries.json`을 실행한 뒤 같은 명령에 `tools/week-05-practice-rhythm-v2.json`을 지정한다.

전체 학습 페이지의 Week 6은 Google Docs Day 2의 *Addressing Patient Concerns* 12개 발화를 문장별 한영 말풍선 28개로 표시한다. 영어 말풍선에서 핵심 표현 8개를 굵게 표시한다. 확인한 원문과 역할별 녹음 대본은 `W6/`에 있다. Eleven Multilingual v2로 생성한 기존 피지오 여성 Rachel·남성 Australian Neutral과 환자 John C의 녹음에서 문장별 재생 파일을 추출했다. 원본과 기존 33개 일반 재생 클립의 경계는 `W6/audio-source-manifest.json`, 새 문장별 재생 클립 18개의 경계와 현재 말풍선 번호는 `W6/audio-sentence-manifest.json`에 있다. 여성 음성은 남성 대사의 대표 음량에 맞춰 +10.45dB 보정했다.

Week 6은 문장 17개에서 총 49개 구간으로 나눠 연습을 제공한다. 사용자 지정 슬래시를 적용한 14문장은 기존 역할별 녹음에서 각 구간과 누적 연결 음성을 추출했다. 나머지 3문장의 연습 음성은 기존 파일을 사용한다. 현재 나눠 연습의 재현은 `python tools/build-practice-audio.py tools/week-06-practice-manual-v3.json`을 사용한다.

전체 학습 페이지의 Week 6은 ‘대화 연습’과 ‘통증 표현’ 탭을 제공한다. Sally의 자료에 나온 통증 표현 10개, 한국어 뜻, 환자 예문은 `docs/weeks.json`의 `painExpressions`에 있다. 예문에 나오는 표현은 굵게 표시하고, Eleven Multilingual v2의 John C 보이스로 각각 생성한 10개 MP3를 문장별로 재생한다. 음성은 `docs/audio/week-06/pain-examples-2026-12-04/`에 있다.

전체 학습 페이지의 Week 7은 사용자가 확정한 Day 2 *Guiding a Bodyweight Squat*의 14개 발화를 문장별 한영 말풍선 20개로 표시한다. 확정 원문과 역할별 생성 대본은 `W7/`에 있다. Eleven Multilingual v2의 기존 보이스 Rachel·Australian Neutral·John C로 역할별 원본을 생성했다. 역할별 원본 MP3와 Rachel의 첫 문장에 사용한 재생성 원본은 `docs/audio/week-07/original/`에 있다. 일반 재생 경계와 음량은 `W7/audio-source-manifest.json`에 있다. 여성 보이스는 피지오 남성 대사의 대표 음량에 맞춰 일반 재생·나눠 연습·전체 참조에 동일하게 +8.19dB를 적용했다.

Week 7의 피지오 영어 대사에서는 운동 순서 안내, 동작 시범과 자세 설명, 환자의 이해도와 편안함 확인에 쓰는 표현을 굵게 표시한다. 나눠 연습 중에는 현재 구간을 강조하고, 닫으면 원래 볼드를 복원한다.

Week 7의 긴 7문장은 24구간으로 나눠 연습한다. 예를 들어 `as if you're going to / sit on a chair.`를 따로 따라 말한 뒤 같은 문장 안에서 연결한다. 짧은 응답은 일반 재생을 사용한다. 연습 구간과 연결 음성은 기존 녹음의 연속 구간에서 추출했다. 연습 음성을 처음부터 재현할 때는 `python tools/build-practice-audio.py tools/week-07-practice-boundaries.json`을 실행한 뒤, 같은 명령에 `tools/week-07-practice-beginners-v2.json`을 지정한다.

## 매주 자료 추가

1. `STUDY_PRINCIPLES.md`의 절차를 읽고, 최신 대본과 환자 인물 정보, 피지오 남녀·환자 고정 음성을 확인한다.
2. 긴 발화를 의미·호흡 단위로 나누고 한국어를 맞춘다. 사용자가 표시한 슬래시를 따른다.
3. `docs/weeks.json`의 `weeks`에 고유 id(`week-02`)를 추가한다. `week-template.json`은 구조 참고용이며 예시 내용을 그대로 발행하지 않는다. 기존 주차를 유지한다.
4. `docs/audio/week-02/` 아래에 파일을 넣고 다음 규칙으로 연결한다.
5. 끝소리와 다음 첫소리, 문장별·전체 재생, 모드·보이스·Gap·반응형 동작을 검증한다.
6. main에 push하고 GitHub Actions 성공을 확인한다. 특정 주차는 사이트 URL 뒤 `#week-02`로 공유한다.

### 권장 입력 파일

```text
W2/
  W2_script.md
  W2_PT_female.mp3
  W2_PT_male.mp3
  W2_pt.mp3
```

역할별 긴 파일이나 문장별 파일 모두 가능하다. 일부 수정만 한 경우 `W2/revised/`에 변경 문장만 이어 붙인 남녀 파일을 넣어도 된다. 원본은 보존한다.

### JSON 음성 연결

피지오 문장:

```json
{"speaker":"Physio","en":"...","ko":"...","audioVoices":{"female":"audio/week-02/female/01.m4a","male":"audio/week-02/male/01.m4a"}}
```

환자 문장:

```json
{"speaker":"Patient","en":"...","ko":"...","audio":"audio/week-02/patient/01.m4a"}
```

주차에 `patient.id`와 `patient.name`을 기록한다. 같은 환자는 같은 보이스를 사용한다. 연결 경로는 `docs/` 기준이다. 브라우저 TTS로 원본 음성을 대체하지 않는다.

긴 파일을 직접 참조하는 기존 구조도 `docs/audio-source.mjs`에서 지원한다. 피지오는 `physioAudio.female/male` + 문장별 `segments.female/male.{start,end}`, 환자는 `patientAudio` + 문장별 `start/end`를 쓴다. 문장별 파일이 우선한다. 일반 단일 `audio`만으로 새 피지오 남녀 버전을 연결하지 않는다. 짧은 파일로 분할하면 끝 경계를 더 정확히 관리할 수 있다.

Week 3 첫 문장의 나눠 연습은 사용자 요청에 따라 `Can you tell me more about / what's been happening / with your back?`으로 변경했다. 원문과 전체 듣기는 유지한다. 재생성 순서는 기존 대사·나눠 연습 빌드 → 여성 음량 보정 → `python tools/build-week-03-opening-practice.py`이며, 마지막 단계는 이 한 말풍선만 바꾼다. 경계와 검증은 `tools/week-03-opening-practice-v2.json`에 기록한다.

## 보이스 음량 맞추기

여성 보이스가 작다는 청취 피드백에 따라 Week 1·2·3의 여성 음량을 각각 +12.96dB, +8.95dB, +11.35dB 올렸다. 각 주차의 현재 남성 대사 음량 중앙값을 기준으로 잡고, 여성 일반 재생·나눠 연습·전체 원본 참조에 주차별 동일 게인을 적용했다. 원본과 이전 컷은 그대로 보존한다. 현재 여성 파일은 각 주차의 `volume-balanced-2026-11-09/` 아래에 있으며 `docs/weeks.json`이 연결 기준이다.

재생성은 기존 대사·나눠 연습 빌드 뒤 `python tools/balance-female-audio.py tools/female-volume-balance-2026-11-09.json` 순서로 한다. 기록에는 원본 해시와 보정 전후 LUFS·true peak를 남긴다. 일정한 게인만 적용하며 압축·리미터·페이드·분할 경계 변경은 하지 않는다. 다음 주차에서도 먼저 보이스별 음량을 측정하고 피크 여유를 확인해 같은 방식으로 맞춘다.

## 대본·음성 수정

사용자의 최신 대본을 기준으로 수정한다. 다른 대사와 환자 음성은 필요한 부분만 교체한다. 내용이 달라진 음성·시간 매핑은 해제하고 새 파일을 연결한다. 미완성 전체 듣기는 문장을 몰래 건너뛰지 않게 비활성화한다.

원본에서 뒤쪽을 최대 약 0.5초 더 가져와 끝소리를 살리되 다음 말을 섞지 않는다. 파형과 실제 끝소리를 시간 추정보다 우선한다. 무음을 덧붙이지 않는다. 공유 경계를 바꾸면 다음 말풍선의 시작도 확인한다. 수정 파일은 새 경로를 사용한다.

현재 연결 상태의 기준은 항상 `docs/weeks.json`이다. `tools/`에는 과거 버전의 분할·검증 기록도 남아 있다. `tail-500ms/`는 폐기된 합성 무음 방식이며 현재 파일로 되돌리지 않는다. `natural-tail/`, `revised/`, `end-fix/` 등도 이름만 보고 현재 상태를 추정하지 않는다.

## 검증·배포

### 운영자 접속 집계 제외

`https://willow-baek.github.io/igp-patient-communication/analytics-settings.html?analytics=off`를 본인이 사용하는 각 브라우저에서 한 번 열면 접속 제외가 저장된다. 이 설정 링크는 팀원에게 공유하지 않는다. 상태 확인·해제는 `analytics-settings.html`에서 한다. 설정 페이지 자체는 집계하지 않는다.

설정은 `igp-analytics-excluded`라는 브라우저 저장값으로 유지되므로 국가·IP·와이파이·모바일 데이터 변경과 무관하다. 기기·브라우저별로 설정하며, 시크릿 모드·사이트 데이터 삭제·브라우저의 저장 데이터 자동 정리 후에는 재설정이 필요할 수 있다. 같은 브라우저를 공유하면 그 브라우저를 쓰는 다른 사람도 제외된다. 이미 열린 다른 학습 탭도 제외 설정을 받으면 수집을 중단하고 새로고침한다. 해제 후에는 기존 학습 탭을 새로고침한다.

`analytics.js`는 공개 호스트의 프로젝트 경로에서만 GA를 불러온다. localhost·로컬 미리보기·저장 접근이 차단된 브라우저는 수집하지 않는다. 과거 GA 기록은 변경하지 않으며, 공개 사이트를 통한 운영자 방문도 제외 설정 이전 기록에는 남아 있다.

```sh
node --input-type=module --check < docs/app.js
node --test tools/*.test.mjs
python3 -m http.server 8080 --directory docs
```

로컬 미리보기: `http://localhost:8080`. 모든 오디오 경로, 남녀 전환 시 환자 음성 고정, 말풍선 전환, 전체 듣기 시작·정지·자연 종료, Gap, 모바일 320/390px와 PC를 변경 범위에 맞춰 확인한다. ASR 대조를 직접 청취 검수라고 보고하지 않는다.

`.github/workflows/pages.yml`이 main의 `docs/`를 GitHub Pages에 자동 배포한다. 배포 산출물 이름은 실행·재실행별로 고유하게 만들고, 업로드 뒤 API에서 파일이 조회되는 것을 확인한 후 배포해 조회 지연·중복 산출물 오류를 방지한다. 코드 수정 시 JS/CSS 자산 버전도 갱신한다. 배포 성공 후 링크를 전달해 사용자가 청취 검수할 수 있게 한다.

## 나눠 연습 자료 추가

공유 원본의 나눠 연습 범위는 Week 1의 3개, Week 2의 8개, Week 3의 11개, Week 4의 20개, Week 5의 13개 말풍선이다. Week 1~3의 48개 대사 검토에서는 26개를 일반 재생으로 유지했다. Week 4에서도 안정적인 내부 쉼이 없거나 짧은 완성 문장은 일반 재생으로 연습한다. 더블클릭한 말풍선 안에서만 짧은 구간부터 전체 말풍선까지 이어 연습한다. 같은 화자의 차례여도 마침표·물음표·느낌표로 끝난 문장은 다음 문장과 묶지 않는다. 짧은 “That makes sense.”는 기존 단독 재생을 사용한다.

`weeks.json`의 선택적 `practice`는 `scriptRevision`과 일치해야 한다. 각 unit은 원문 말풍선의 0부터 시작하는 `lines`와 원문과 정확히 일치하는 `text`를 가진다. 한 문장 연습은 `chunks`·`audio`, 여러 문장을 순서대로 연습하는 자료는 `sentences` 배열에 문장별 `text`, 문자 `range`, `chunks`, `audio`를 둔다. `sentences`는 첫 문장에서 시작해 말풍선 전체를 빠짐없이 덮어야 한다. 피지오는 female/male, 환자는 patient만 둔다. 대본이 바뀌거나 자료가 없으면 해당 연습을 노출하지 않는다.

`tools/week-02-practice-boundaries.json`은 최초 경계 이력이고 `tools/week-02-practice-tail-v2.json`은 끝 여유 조정 기록이다. `tools/week-02-practice-fine-v3.json`은 긴 구간을 세분화한 기록이며, `tools/week-02-practice-sentences-v4.json`은 문장별 분리 이력이다. 최신 `tools/week-02-practice-bubbles-v5.json`에 말풍선별 독립 범위와 원본 경계를 기록하고 `tools/build-practice-audio.py`로 각 구간과 누적 구간을 원본에서 직접 추출한다. 연결 연습과 전체 발화도 원본의 연속 구간이며 조각을 합치지 않는다. 일반 HTML 오디오 재생을 공유하므로 속도와 음높이 보정 동작을 유지하고, 구간 끝은 파일 종료로 처리한다. 모든 단어 조합을 만들지 않고 검수한 추천 구간과 누적 구간만 생성한다.

생성 예시: `python tools/build-practice-audio.py tools/week-02-practice-bubbles-v5.json` (imageio-ffmpeg 필요). 새 음성이나 경계 수정은 새 자산 버전 경로를 사용한다. 바뀐 질문과 말풍선은 `practice-v5/`를 사용한다. 현재 연결의 기준은 `docs/weeks.json`이다. 최신 계획 파일의 기존 `audio` 연결은 유지하고 `tracks`에 지정한 역할만 교체한다. `assetVersion`으로 새 자산 경로를 지정한다. 각 구간 끝에 원본 여유 0.1~0.3초를 목표로 더하되, 다음 단어가 붙는 곳은 경계별로 더 짧게 제한한다. 합성 무음은 추가하지 않는다. 말풍선별로 분리한 구간의 ASR 기록은 `tools/week-02-practice-bubbles-v5-verification.json`이며 직접 청취 검수와 구분한다. 이전 파일과 검증 기록은 유지한다.

사용자가 지정한 Week 3 첫 문장 구분은 유지한다. 그 외 구간은 실제 녹음의 쉼을 먼저 확인하고 의미 단위를 다음 기준으로 삼는다. 단어 수 상한에 맞추지 않으며, 자연스럽게 이어지는 명사구·전치사구를 짧은 조각으로 기계적으로 쪼개지 않는다. 영어 원문과 일반 재생용 말풍선은 유지한다.

최신 전체 검토 기록은 `tools/practice-breath-review-2026-11-09.json`, ASR 검증은 `tools/practice-breath-verification-2026-11-09.json`이다. 소스는 음량이 보정된 현재 말풍선 파일이며 추가 게인을 적용하지 않는다. 새 연습 파일은 각 주차의 `practice-breath-2026-11-09-v3/`에 있다. Week 3 첫 문장은 요청한 구분과 검증한 `practice-opening-2026-11-09-v2/`를 유지한다. 기존 빌드·음량 보정·첫 문장 빌드를 마친 뒤 **마지막으로** `python tools/build-breath-practice.py`를 실행해야 현재 연결을 재현한다. 이전 경계 파일은 이력으로 보존한다.

기존 1~3주차에서 한 말풍선에 “Okay.”, “I see.”처럼 짧은 응답과 질문·설명이 함께 있으면, `unit.range`에 해당 문장의 0부터 시작하는 문자 범위를 저장해 질문·설명만 연습한다. 화면의 원문 전체는 유지하고 선택한 문장 안에서만 강조·누적 연결한다. 다른 완성 문장을 함께 누적하지 않는다.


Week 4 환자의 여러 문장이 있는 말풍선은 첫 문장부터 순서대로 연습한다. “Not really.” 같은 짧은 첫 문장도 통째로 첫 단계에 포함한다. 다음 문장으로 넘어가면 그 문장 안에서만 추천 구간·누적 연결·문장 전체를 연습하며, 앞 문장을 함께 누적하지 않는다. 짧은 한 문장뿐인 14번 환자 대사는 일반 재생을 사용한다. 기존 볼륨·전체 듣기·말풍선 원문·기존 구간 경계는 유지한다. 순서 복원 자료와 새로 필요한 문장 파일의 경계는 `tools/week-04-practice-first-sentence-v3.json`에 보존한다.


사용자 요청에 따라 Week 4 본문 말풍선은 유지한 채 긴 나눠 연습 구간을 더 짧게 나눴다. “It started about six weeks ago / during a particularly busy period at work.”, “They prescribed ibuprofen / and advised me to keep moving / and avoid prolonged bed rest.”처럼 의미 단위로 구분한다. 첫 문장부터 시작하고 문장마다 누적 연결을 초기화하는 동작은 유지한다. 현재 여성 보정 전체 녹음과 환자 원본의 연속 구간에서 추출하며, 추가 게인은 적용하지 않는다. 짧은 구간의 기본 계획은 `tools/week-04-practice-shorter-v4.json`이다. 그 뒤 `python tools/build-week-04-incident-tail.py`로 아래 끝소리 수정을 적용하고, `python tools/build-week-04-patient-manual-practice.py`로 첫 환자 대사의 이전 구분을 재현한 뒤, 마지막으로 `python tools/build-week-04-all-manual-practice.py`를 실행해 최신 전체 대사 구분을 반영한다.

2026-11-17 사용자 청취 피드백으로 Week 4 첫 환자 말풍선의 나눠 연습 “any specific injury or incident” 끝을 원본 8.27초에서 8.42초로 0.15초 늘렸다. 같은 끝을 쓰는 누적 구간도 교체하고 다음 “that triggered it.”의 시작을 8.42초로 맞췄다. 세 파일은 `practice-incident-tail-2026-11-17-v5/`에 보존하며 일반 재생·대본·볼륨·나머지 연습 파일은 유지한다. 경계와 원본 해시는 `tools/week-04-incident-tail-v5.json`, 재현은 `tools/build-week-04-incident-tail.py`다. 파형·스펙트럼과 새 파일 세 개의 ASR 일치를 확인했다. 기존 컷도 ASR에서는 전체 단어로 인식되므로 ASR만으로 끝소리 보존을 단정하지 않으며, 직접 청취 검수로 보고하지 않는다.

2026-11-17 사용자가 Week 4 첫 환자 대사의 쪼개기 위치를 직접 지정했다. 첫 문장은 `It started / about six weeks ago / during a particularly busy period / at work.`, 두 번째 문장은 `I was sitting at my desk / for long hours, / but there wasn't any / specific injury or incident / that triggered it.`으로 연습한다. 두 문장은 계속 독립적으로 누적하며 본문·일반 재생·다른 말풍선·볼륨은 유지한다. `incident` 끝은 앞서 확인한 원본 8.42초를 유지한다. 최신 계획은 `tools/week-04-patient-manual-v6.json`, 파일은 `practice-patient-manual-2026-11-17-v6/`이며 해당 이전 버전의 재현 단계는 `python tools/build-week-04-patient-manual-practice.py`다. 이 구분은 아래 전체 사용자 지정 v7로 대체했다. 원본 연속 구간에서 추출한 새 파일 16개 모두 ASR로 기대 문장과 대조했으며 직접 청취 검수와 구분한다.

2026-11-17 사용자가 4주차 대화문 전체에 `/` 구분을 지정했다. 현재는 기존 20개 본문 말풍선 모두에서 치료사 남녀·환자 고정 보이스로 총 70개의 사용자 지정 구간을 연습한다. 원본의 마지막 치료사 차례는 기존처럼 두 본문 말풍선에 유지하며 선택한 구간도 각 말풍선 안에 둔다. 완성된 구간 끝에서 누적 연결을 다시 시작하되, 사용자가 한 구간으로 표시한 “over the last few weeks. Initially, I only felt it occasionally,”는 마침표를 가로질러도 그대로 유지한다. 첫 환자 대사의 이전 9구간은 이번 7구간으로 대체하며 `incident` 끝 8.42초는 유지한다. 최신 계획은 `tools/week-04-all-manual-v7.json`, 최종 재현은 `python tools/build-week-04-all-manual-practice.py`, 현재 파일은 `practice-all-manual-2026-11-17-v7/`다. 본문·일반 재생·전체 듣기·음량·기존 자산은 유지한다. 원본 대사별 단어 시간 재확인은 `tools/week-04-all-manual-word-review-v7.json`, 인접 조각 경계 검토는 `tools/week-04-all-manual-boundary-review-v7.json`, 현재 파일의 ASR 결과는 `tools/week-04-audio-verification.json`에 보존한다. 직접 청취 검수와 구분한다.

전체 수동 구분 v7의 검증 요약은 `tools/week-04-all-manual-validation-v7.json`이다. 새 연습 파일 163개 중 156개는 ASR 문구가 일치하고, 짧은 접속사·어미·연결 발음 등 7개는 인식 차이를 검토 항목으로 남겼다. 완성 연습 그룹 39개와 원본 대사별 재정렬 31개는 모두 대본과 일치했다. 이 결과는 직접 청취 확인을 대신하지 않는다.

## Week 9 — 주치의 진료 권하기

정식 Week 9는 사용자가 제공한 *Referring a Patient to Their GP* 17개 발화를 정확한 29개 문장별 말풍선으로 표시한다. Eleven Multilingual v2 Rachel·Australian Neutral·John C 원본과 47개 문장 음성은 `docs/audio/week-09/`에 있다. ASR 검증과 실제 무음 구간을 확인하여 원본에서 문장 음성을 추출하고 여성 음성을 남성 수준으로 +7.07dB 보정했다. 원문과 역할별 대본, 구간·검증 기록은 `W9/`를 기준으로 한다. 무료 공개 범위 및 기존 비밀번호 설정에는 변경이 없다. 긴 11개 대화 문장은 22개 의미 구간으로 나눠 연습한다. PC 더블클릭/모바일 길게 누르기 또는 Shift+Enter로 기존 구간 연습을 열며, 짧은 대사와 안전한 구간 경계를 확보하지 못한 대사는 일반 재생을 유지한다. 원본의 연속 추출 구간 및 기존 문장 전체 음성을 사용하며, 합성 무음을 넣지 않는다. 재현: `python tools/build-week-09-practice.py`, 경계 및 구간별 ASR 확인은 `tools/week-09-practice-boundaries.json`. Week 8과 같은 패턴 쉐도잉·패턴 암기 탭을 제공한다. `docs/week-09-study.json`에 핵심 패턴 4개·통문장 그룹 1개와 총 17개 예문을 등록했다. Rachel 대화 원본의 9개 문장 음성을 재사용하고 변형 예문 8개만 새로 생성했다. 추가 녹음 원본과 보정 음성은 `docs/audio/week-09/shadow-rachel-v1/`, 구간 검증 기록은 `tools/week-09-shadow-verification.json`에 있다. 직접 청취 검수와 ASR·파형 검증을 구분한다.
