// 같은 항목을 복사해 추가하세요. hidden: true는 비공개가 아닌 화면 숨김입니다.
// assets/images/profile/ 폴더의 파일명을 입력하세요. 첫 사진은 대표, 나머지는 서브 사진입니다.
// 이미지 설명 예시 { file: "photo.webp", alt: "현장 사진" }. 줄바꿈은 \n 으로 입력합니다.
// category 목록 · 학력 / 경력 / 뮤지컬 / 콘서트 / 앨범 / 공연 / 종교 및 찬양 / 기타 활동
window.profileData = [

  // ── 학력 ──
  {
    category: "학력",
    hidden: true,
    title: "소하 고등학교",
    work: "2회 졸업",
    date: "1998~2000",
    images: ["soha.webp"],
  },
  {
    category: "학력",
    title: "추계 예술 대학교",
    work: "실용음악학과 음향 전공 학사 졸업\n사용 가능 프로그램 : PROTOOLS, RX6, QLab",
    date: "2007~2010",
    images: [
      "chugye.webp",
      {"file": "tool-protools.webp", "alt": "PROTOOLS"},
      {"file": "tool-RX6.webp", "alt": "RX6"},
      {"file": "tool-qlab.webp", "alt": "QLab"},
    ],
  },

  // ── 경력 ──
  {
    category: "경력",
    title: "다이나톤",
    work: "AS, 연구소 사운드 개발, 기획마케팅",
    date: "2014~2025",
    images: [
      "dynatone.webp",
      {"file": "dynatone_24.webp", "alt": "다이나톤  기획마케팅부 명함"},
      {"file": "dynatone_home.webp", "alt": "다이나톤 홈페이지 전체 기획, 카피라이팅, 개발, 관리"},
      {"file": "dynatone_luvol.webp", "alt": "LUVOL 브랜드 슬로건 'Let Us Vibe On Life / 나만의 바이브를 찾다' 기획, 드럼 상품 기획"},
      {"file": "dynatone_luvol_app_ap.webp", "alt": "LUVOL 'PS-300' 모델 전용 앱 기획, 개발, 등록, 수정, 관리 (애플)"},
      {"file": "dynatone_luvol_app_an.webp", "alt": "LUVOL 'PS-300' 모델 전용 앱 기획, 개발, 등록, 수정, 관리 (안드로이드)"},
    ],
  },
  {
    category: "경력",
    title: "남서울 예술 종합학교",
    work: "실용음악학부 음향 전공 교수",
    date: "2013",
    images: [
      "naa.webp",
      {"file": "naa_professor.webp", "alt": "남서울 예술 종합학교 명함"},
    ],
  },
  {
    category: "경력",
    title: "서울 종합 예술 실용학교",
    work: "실용음악 음향 담당 사원",
    date: "2011",
    images: [
      {"file": "SAC.webp", "alt": "서울 종합 예술 학교"},
      {"file": "SAC_sound.webp", "alt": "서울 종합 예술 학교 사원증"},
    ],
  },
  {
    category: "경력",
    title: "에코브리드\n(CEO : 시나위 신대철)",
    work: "레코딩 엔지니어",
    date: "2008~2010",
    images: [
      {"file": "echobrid.webp", "alt": "에코브리드"},
      {"file": "echobrid_soundengineer.webp", "alt": "에코브리드 명함"},
    ],
  },

  // ── 뮤지컬 ──
  {
    category: "뮤지컬",
    title: "뮤지컬 '오디션'",
    work: "대학로 뮤지컬 음향 감독, 세팅, 오퍼레이팅, RF",
    date: "2011~2013",
    images: ["musical_audition12.webp"],
  },
  {
    category: "뮤지컬",
    title: "뮤지컬 '페이스오프'",
    work: "대학로 뮤지컬 음향 감독, 세팅, 오퍼레이팅, RF",
    date: "2012",
    images: ["musical_faceoff.webp"],
  },
  {
    category: "뮤지컬",
    title: "어린이 뮤지컬 '초록이의 우당탕탕 세계 여행'",
    work: "소월아트홀 뮤지컬 음향 감독, 세팅, 오퍼레이팅, RF",
    date: "2012",
    images: ["musical_chorok.webp"],
  },

  // ── 콘서트 ──
  {
    category: "콘서트",
    title: "콘서트 '게이트 플라워즈'",
    work: "스테이지 스태프",
    date: "2012",
    images: ["concert_gateflowers.webp"],
  },
  {
    category: "콘서트",
    title: "콘서트 '쌈지 사운드 페스티벌'",
    work: "스테이지 스태프, 드럼 테크니션",
    date: "2009",
    images: ["concert_ssamssafe.webp"],
  },
  {
    category: "콘서트",
    title: "콘서트 '신중현, 시나위, 서울전자음악단 미인'",
    work: "스테이지 스태프",
    date: "2008",
    images: [{"file": "concert_miin.webp", "alt": "콘서트 '미인'"}],
  },
  {
    category: "콘서트",
    title: "콘서트 '김동률 Monologue'",
    work: "스테이지 스태프",
    date: "2008",
    images: ["concert_kimdongryul.webp"],
  },

  // ── 앨범 ──
  {
    category: "앨범",
    title: "앨범 '마늘 1st Single HAPPY DAY'",
    work: "코러스 레코딩 엔지니어",
    date: "2012",
    images: ["album_maneul.webp"],
  },
  {
    category: "앨범",
    title: "앨범 '더 링크 1st Single'",
    work: "서브 레코딩 엔지니어 by.Echobrid",
    date: "2009",
    images: ["album_therink.webp"],
  },
  {
    category: "앨범",
    title: "앨범 '그루브 하우스 Memory'",
    work: "서브 레코딩 엔지니어 by.Echobrid",
    date: "2009",
    images: ["album_groovehouse.webp"],
  },
  {
    category: "앨범",
    title: "앨범 '필름 스타 1st Single'",
    work: "서브 레코딩 엔지니어 by.Echobrid",
    date: "2008",
    images: ["album_filmstar.webp"],
  },

  // ── 공연 ──
  {
    category: "공연",
    title: "마로니에 걸스 / 조아라 / 군호 쇼케이스 In COEX TTL Zone",
    work: "음향 스태프",
    date: "2009",
    images: [],
  },
  {
    category: "공연",
    title: "국립극장 '별주부전', '문양숙 가야금 독주회'",
    work: "음향 스태프",
    date: "2009",
    images: [],
  },
  {
    category: "공연",
    title: "국립국악 관현악단 국악콘서트 '잔치'",
    work: "음향 스태프",
    date: "2009",
    images: [],
  },
  {
    category: "공연",
    title: "생거 진천문화축제 초청 연극 '바리, 세상밖으로'",
    work: "음향 오퍼레이터",
    date: "2012",
    images: [],
  },
  {
    category: "공연",
    title: "의정부 음악극 축제 '뮤지컬 오디션'",
    work: "음향 감독, 세팅, 오퍼레이팅, RF",
    date: "2013",
    images: [],
  },

  // ── 종교 및 찬양 ──
  {
    category: "종교 및 찬양",
    title: "천주교 수원교구",
    work: "광명지구 소하동성당\n1대 드럼",
    date: "1990~2019",
    images: ["etc_catholic_suwon.webp"],
  },
  {
    category: "종교 및 찬양",
    title: "천주교 서울대교구",
    work: "제15 영등포-금천 지구 시흥4동성당",
    date: "2020~현재",
    images: ["etc_catholic_seoul.webp"],
  },
  {
    category: "종교 및 찬양",
    title: "가톨릭 록밴드 '세인트록 SAINT.ROCK'",
    work: "리더 & 드럼",
    link: {"url": "https://www.instagram.com/saint._.rock", "label": "<인스타그램> 가톨릭 록밴드 세인트록"},
    date: "2025~현재",
    images: [{"file": "etc_band_saintrock.webp", "alt": "가톨릭 록밴드 세인트록"}],
  },
  {
    category: "종교 및 찬양",
    title: "가톨릭 찬양사도 협회",
    work: "정회원\n음향 엔지니어, 드럼/퍼커션 연주자",
    date: "2024~현재",
    images: [
      "etc_catholic_cch.webp",
      {"file": "etc_catholic_cch_me.webp", "alt": "가톨릭 찬양사도 협회 프로필"},
    ],
  },
  {
    category: "종교 및 찬양",
    title: "가톨릭 청년 찬양팀 '셀라 Selah'",
    work: "드럼 & 퍼커션 & 음향",
    link: {"url": "https://www.youtube.com/@selah_cantabile_catholic", "label": "<유튜브> 가톨릭 청년 찬양팀 셀라"},
    date: "2023~현재",
    images: [{"file": "etc_catholic_selah.webp", "alt": "천주교 수원교구 찬양팀 셀라 Selah"}],
  },
  {
    category: "종교 및 찬양",
    title: "천주교 수원교구 선택",
    work: "전례분과\n드럼 & 퍼커션 & 음향",
    link: {"url": "https://www.youtube.com/watch?v=biIooF4kdr8", "label": "<유튜브> 제13회 수원교구 창작성가제 '수선전분-나눔'"},
    date: "2019~2022",
    images: [
      "etc_catholic_choice.webp",
      {"file": "etc_catholic_choice13.webp", "alt": "제13회 수원교구 창작성가제"},
      {"file": "etc_catholic_choice_nanum.webp", "alt": "수선전분-나눔"},
    ],
  },
  {
    category: "종교 및 찬양",
    title: "천주교 수원교구 찬양사도협의회",
    work: "드럼 & 퍼커션 세션",
    date: "2016~2019",
    images: [
      "etc_catholic_sch.webp",
      {"file": "etc_catholic_sch10.webp", "alt": "제10회 수원교구 창작성가제"},
      {"file": "etc_catholic_sch11.webp", "alt": "제11회 수원교구 창작성가제"},
      {"file": "etc_catholic_sch12.webp", "alt": "제12회 수원교구 창작성가제"},
    ],
  },
  {
    category: "종교 및 찬양",
    title: "천주교 수원교구 비다누에바",
    work: "12대 음악 팀장\n14,15대 회장",
    link: {"url": "https://www.catholictimes.org/262025", "label": "<가톨릭신문> 비다누에바 100차 기념 인터뷰"},
    date: "2009~2011\n2014~2016",
    images: ["etc_catholic_vidanueva.webp"],
  },

  // ── 기타 활동 ──
  {
    category: "기타 활동",
    title: "록밴드 '씨나락 SEENAROCK'",
    work: "드럼",
    link: {"url": "https://www.youtube.com/watch?v=NU5we5676K0", "label": "<유튜브> 영원한 승리자 (kt wiz 서포터즈 카이져스 비공식 응원가)"},
    date: "2010~2015",
    images: [
      {"file": "etc_band_seenarock.webp", "alt": "Rockband 'SEENAROCK'"},
      {"file": "etc_band_seenarockDR.webp", "alt": "록밴드 씨나락 드럼"},
      {"file": "etc_band_seenarock_kaizers.webp", "alt": "kt wiz 서포터즈 카이져스 비공식 응원곡 '영원한 승리자' 편곡, 연주"},
    ],
  },
  {
    category: "기타 활동",
    title: "극단 '열 熱'",
    work: "대표 & 음향 감독",
    date: "2019~2020",
    images: ["etc_theater_yeol.webp"],
  },
];
