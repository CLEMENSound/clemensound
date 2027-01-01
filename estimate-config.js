// 견적 페이지 편집 방법 · 저장한 뒤 estimate.html을 새로고침하세요.
// name은 서비스명, price는 부가세 제외 시작가입니다. 상담형은 price 대신 onRequest를 씁니다.
// assets/images/estimate 폴더에 사진을 넣고 서비스별 photos에 순서대로 등록하세요.
// photos: [
//   { photo: "stage.webp", alt: "무대 전체 모습" },
//   { photo: "mixer.webp", alt: "믹서와 음향 운영석" },
// ],
// 사진이 없으면 photos: []로 두세요. 첫 사진이 대표 사진입니다.
// description은 소개, equipment는 제공 항목과 수량, tags는 추천 행사, note는 안내 문구입니다.
// 장비를 추가하려면 equipment 안에 ["무선 마이크", "2대"], 형식으로 한 줄씩 적으세요.
// 보유 수량을 제한하는 장비는 [항목, 모델명, 재고 코드, 기본 대수]로 입력합니다.
// 예시 ["유선 인이어 모니터", "", "iem", 2],  기본 대수는 표시와 추가 한도에 함께 반영됩니다.
// 장비별 최대 수량은 equipment-data.js에서 관리합니다. 시간 연장은 여기서 max를 수정하세요.
// 영문 서비스 코드와 requestType(문의 양식 분류)은 유지하세요.
window.estimateConfig = {
  groups: {
    event: {
      name: "라이브 음향 서비스",
      intro: "행사의 규모와 목적에 맞는 음향 시스템 구성부터 설치, 현장 운영, 철수까지 전문적인 음향 서비스를 제공합니다.서비스 구성은 참고용이며 현장 상황과 고객 요청에 따라 달라질 수 있습니다."},
    technical: { name: "음향 기술 서비스" },
  },
  // 할증용 일당(원, 부가세 제외)과 기본 작업 시간. 공연 시간 제외, 휴게시간 포함.
  labor: {
    hoursPerDay: 9,
    daily: { main: 300000, rf: 200000, assistant: 150000 },
  },
  // crew는 기본요금에 포함된 인원입니다. 예시 { main: 1, rf: 1, assistant: 1 }
  // 기본 인력은 일당을 다시 청구하지 않으며 조조·심야 할증에만 반영됩니다.
  services: {

    support: {
      group: "event",
      name: " RF· 음향 보조",
      english: "RF & Sound Assistant",
      crew: { assistant: 1 },
      crewLabel: "RF· 음향 보조 엔지니어",
      priceFromCrew: true,
      requestType: "현장 오퍼레이팅",
      photos: [
        { photo: "../estimate/Sound RF Assistant.webp", alt: "RF· 음향 보조" },
			],
      description: "메인 엔지니어와 협업해 무선 마이크 관리와 무대 음향 설치· 운영· 철수를 함께 지원합니다.",
      heading: "서비스 구성",
      equipment: [
        ["주파수 관리", "무선 주파수 스캔, 간섭 점검 및 마이크 채널 설정"],
        ["마이크 배정", "송수신기와 안테나 점검, 출연자별 마이크 배정"],
        ["공연 중 모니터링", "배터리 잔량과 무선 수신 상태 확인 및 관리"],
        ["장비 설치", "장비 반입, 스피커와 마이크 설치, 오디오·전원 케이블 연결"],
        ["무대 운영", "무대 마이크와 핀마이크 착용, 모니터 세팅, 리허설 및 현장 운영 지원"],
        ["철수", "시스템 철수, 장비 정리 및 반출"],
      ],
      tags: ["연극", "뮤지컬", "콘서트", "음악회", "합창제", "기업 행사", "학교 축제"],
      note: "메인 엔지니어 및 장비는 포함되지 않습니다. 장비 대여료, 출장비 및 조조· 심야 작업 비용은 별도입니다.",
    },

    operating: {
      group: "event",
      name: "오퍼레이팅", english: "Sound Operating",
      price: 300000,
      crew: { main: 1, rf: 0, assistant: 0 },
      requestType: "현장 오퍼레이팅",
      photos: [	
        { photo: "../estimate/Sound Operating.webp", alt: "음향· RF 보조" },
					],
      description: "행사장에 설치된 기존 음향 시스템을 활용하여 전문 엔지니어가 안정적인 현장 음향을 운영합니다.",
      heading: "서비스 구성",
      equipment: [
        ["현장 운영", "전문 음향 엔지니어"],
        ["음향 시스템", "기존 장비 활용"],
        ["사전 점검", "시스템 및 노이즈"],
        ["연결", "마이크· 음원· 영상"],
        ["채널별 조정", "음량 및 음색"],
        ["리허설", "사운드 체크 포함"],
      ],
      tags: ["종교행사", "기업 및 기관 행사", "학교 행사", "문화공연", "밴드 공연"],
      note: "기존 장비의 상태와 사용 가능 여부를 사전에 확인하며, 추가 장비 및 현장 답사가 필요한 경우 별도 비용이 발생할 수 있습니다.",
    },

    essential: {
      group: "event",
      name: "에센셜 패키지", english: "Essential Package",
      price: 800000,
      crew: { main: 1, rf: 0, assistant: 0 },
      requestType: "음향 시스템 설치",
      photos: [
        { photo: "../estimate/Essential.webp", alt: "에센셜 패키지 구성" },
        { photo: "../estimate/behringer_XR18.webp", alt: "디지털 믹서" },
        { photo: "../estimate/JBL_PRX915+stand.webp", alt: "메인 스피커" },
        { photo: "../estimate/WATTS_MV4D.webp", alt: "무선 마이크" },
			],
      description: "음성 전달과 배경음악을 중심으로 진행되는 소규모 행사에 적합한 실속형 음향 패키지입니다.",
      heading: "기본 구성",
      equipment: [
        ["현장 운영", "전문 음향 엔지니어"],
        ["디지털 믹서", "behringer XR18", "xr18", 1],
        ["메인 스피커", "JBL EON712", "monitor", 2],
        ["무선 마이크", "WATTS MV4D", "wattspro", 2],
        ["음향 재생", "배경음악 및 영상 음향"],
        ["시스템 설치 및 철수", "포함"],
      ],
      tags: ["강연", "세미나", "소규모 기념식", "미사", "토크쇼",  "스몰웨딩", "소규모 야외행사"],
    },
    performance: {
      group: "event",
      name: "퍼포먼스 패키지", english: "Performance Package",
      price: 1000000,
      crew: { main: 1, rf: 1, assistant: 0 },
      requestType: "음향 시스템 설치",
      photos: [
        { photo: "../estimate/Performance.webp", alt: "퍼포먼스 패키지 구성" },
				{ photo: "../estimate/behringer_WING-COMPACT.webp", alt: "디지털 믹서" },
				{ photo: "../estimate/behringer_SD16.webp", alt: "스테이지 박스" },
        { photo: "../estimate/JBL_PRXONE.webp", alt: "메인 스피커" },
        { photo: "../estimate/sennheiser_ew100g3_s.webp", alt: "무선 마이크" },
        { photo: "../estimate/JBL_EON712.webp", alt: "무대 모니터" },
			],
      description: "다양한 진행 순서와 출연자, 음원 재생 및 무대 모니터링이 필요한 행사와 공연을 위한 전문 음향 패키지입니다.",
      heading: "기본 구성",
      equipment: [
        ["현장 운영", "전문 음향 엔지니어 + RF 엔지니어"],
        ["디지털 믹서", "behringer WING Compact", "wing", 1],
        ["스테이지 박스", "behringer SD16", "sd16", 1],
        ["메인 스피커+우퍼", "JBL PRXONE", "prxone", 2],
        [" 무선 마이크", "SENNHEISER EW100 G3", "sennheiser", 4],
        ["모니터 스피커", "JBL EON712", "monitor", 2],
        ["음향 재생", "배경음악· 효과음· 영상 음향"],
        ["사전 점검 및 리허설", "포함"],
        ["시스템 설치 및 철수", "포함"],
      ],
      tags: ["기업 행사", "지자체 행사", "학교 행사", "합창제", "시상식", "발표회", "결혼식", "연극", "뮤지컬", "종교행사"],
      note: "출연 인원, 무선 마이크 수량, 리허설 횟수 및 음향 큐 구성에 따라 추가 비용이 발생할 수 있습니다.",
    },
    signature: {
      group: "event",
      name: "시그니처 패키지", english: "Signature Package",
      price: 1800000,
      crew: { main: 1, rf: 1, assistant: 1 },
      requestType: "음향 시스템 설치",
      photos: [
				{ photo: "../estimate/Signature.webp", alt: "시그니처 패키지 구성" },
				{ photo: "../estimate/behringer_WING-COMPACT.webp", alt: "디지털 믹서" },
				{ photo: "../estimate/behringer_SD16.webp", alt: "스테이지 박스" },
        { photo: "../estimate/JBL_PRX915+918XLF.webp", alt: "메인 스피커+서브 우퍼" },
        { photo: "../estimate/sennheiser_ew100g3_s.webp", alt: "무선 마이크" },
        { photo: "../estimate/sennheiser_ew100g3_b.webp", alt: "무선 벨트팩 마이크" },
        { photo: "../estimate/JBL_EON712.webp", alt: "무대 모니터" },
        { photo: "../estimate/behringer_P2.webp", alt: "인이어 모니터" },

			],
      description: "보컬과 악기, 무대 모니터링, 잦은 무대 전환 등 전문적인 라이브 믹싱이 필요한 음악 공연을 위한 맞춤형 음향 패키지입니다.",
      heading: "서비스 구성",
      equipment: [
        ["현장 운영", "전문 음향 엔지니어 + RF 엔지니어 + 보조 엔지니어"],
        ["디지털 믹서", "behringer WING Compact", "wing", 1],
        ["스테이지 박스", "behringer SD16", "sd16", 1],
        ["메인 스피커", "JBL PRX915", "prx915", 2],
        ["서브 우퍼", "JBL PRX918XLF", "subwoofer", 2],
        ["모니터 스피커", "JBL EON712", "monitor", 2],
        ["유선 인이어 모니터", "behringer P2", "iem", 4],
        ["무선 마이크", "SENNHEISER EW100 G3", "sennheiser", 8],
        ["라이브 믹싱", "실시간 믹싱 및 이펙트 운용, 무대 전환"],
        ["트랙 연결", "반주 및 클릭 트랙"],
        ["사전 점검 및 리허설", "사운드 체크 포함"],
        ["시스템 설치 및 철수", "포함"],
      ],
      tags: ["밴드 공연", "찬양 공연", "음악회", "콘서트", "학교 축제", "음악 축제", "야외 공연"],
      note: "출연 인원, 악기 구성, 공간 규모에 따라 음향 시스템을 맞춤 설계합니다. 악기 및 악기용 앰프는 기본 구성에 포함되지 않습니다.",
      excluded: "악기 및 앰프",
    },
    consulting: {
      skipOptions: true,
      group: "technical",
      name: "음향 시스템 점검 및 수정", english: "Sound Consulting",
      price: 300000,
      crew: { main: 1, rf: 0, assistant: 0 },
      requestType: "기존 시스템 점검",
      photos: [
				{ photo: "Sound Consulting.webp", alt: "음향 점검 및 수정 AI 이미지" }
			],
      description: "기존 음향 시스템의 문제점을 진단하고 공간과 사용 목적에 맞는 최적의 개선 방향을 제안합니다.",
      heading: "서비스 구성",
      equipment: [
        ["시스템 점검", "기존 음향 시스템 및 신호 흐름"],
        ["원인 진단", "노이즈· 하울링"],
        ["설정 조정", "시스템 최적화"],
        ["개선 제안", "장비 구성 및 개선 방안"],
      ],
    },
    training: {
      skipOptions: true,
      group: "technical",
      name: "음향 기초 이론 및 장비 운용 교육", english: "Sound Training",
      price: 500000,
      crew: { main: 1, rf: 0, assistant: 0 },
      requestType: "교육 및 세미나",
      photos: [
        { photo: "Sound Training.webp", alt: "교육 현장 AI 이미지" },
      ],
      description: "기초 음향 이론부터 실제 장비 운용까지 현장에서 바로 활용할 수 있는 실습 중심의 교육을 제공합니다.",
      heading: "교육 구성",
      equipment: [
        ["기초 음향 이론", "신호 흐름 이해"],
        ["마이크", "연결 및 사용법"],
        ["믹서", "기본 조작 및 음량 조절"],
        ["문제 대응", "노이즈 및 하울링"],
        ["현장 맞춤 실습", "장비 운용"],
      ],
    },
    installation: {
      group: "technical",
      name: "음향 시스템 판매 및 시공", english: "Sound Installation",
      onRequest: "맞춤 견적",
      requestType: "음향 시스템 설치",
      photos: [
        { photo: "Sound Installation.webp", alt: "설치 전후 비교 AI 이미지" },
      ],
      description: "공간의 특성과 사용 목적을 분석하여 효율적이고 안정적인 음향 시스템을 구축합니다.",
      heading: "서비스 구성",
      equipment: [
        ["현장 답사", "기존 시스템 분석"],
        ["시스템 설계", "음향 장비 선정 및 논의"],
        ["기존 장비", "사용 가능한 장비 활용 및 필요 장비 견적 제시, 교체"],
        ["설치 및 시공", "음향 장비 설치 및 배선"],
        ["시스템 세팅", "튜닝, 최종 점검 및 장비 사용 교육 포함"],
      ],
      note: "현장 답사 및 상담을 통해 시공 범위와 견적을 안내합니다.",
    },
  },

  // consult는 별도 상담 항목과 같은 이름을 사용합니다.
  power: {
    unknown: { name: "전원 사용 여부 미확인", detail: "행사장에 전원 사용 가능 여부를 확인해 주세요." },
    unavailable: { name: "현장 전원 사용 불가", detail: "발전기 필요 여부와 비용을 별도로 상담합니다.", consult: "발전기" },
    available: { name: "전원 사용 가능 (종류 미선택)", detail: "행사장에서 사용할 수 있는 전원 종류를 선택해 주세요." },
    panel: { name: "배전반 사용 가능" },
    outlet: { name: "벽전기(벽면 콘센트) 사용 가능" },
    both: { name: "배전반과 벽전기 모두 사용 가능" },
  },
  indoor: {
    ground: { name: "1층 직접 반입", badge: "추가 비용 없음" },
    lift: { name: "엘리베이터 있음", badge: "추가 비용 없음" },
    stairs: { name: "엘리베이터 없음", actualCost: "사다리차 실비" },
  },
  // 야외 할증은 기본요금에만 적용하며 추가 옵션과 출장비는 제외합니다.
  outdoor: [
    { name: "일반 야외 공연", rate: 20, detail: "운동장, 광장, 공원" },
    { name: "반야외 공연", rate: 10, detail: "지붕이 있는 야외무대" },
    { name: "특수 야외 공연", rate: 30, minimum: true, detail: "해변· 산간· 비포장 환경" },
  ],
  // 왕복 실거리에서 무료 구간을 뺀 후 미터 단위로 비례 계산합니다.
  travel: {
    endpoint: "https://script.google.com/macros/s/AKfycbyDrSbSNWlFIeDeGaSPAxvLbfuhcR5q1Bd5G1tgVBtNZsbuTPRT8ZrFnFLUrkbTieHh/exec",
    freeKm: 20,
    perKm: 700,
  },
  // 시간대별 할증은 해당 시간의 인건비에만 적용합니다.
  shifts: [
    { name: "조조 작업", maxHours: 2, rate: 20, detail: "06:00 ~ 08:00" },
    { name: "심야 작업", maxHours: 8, rate: 50, detail: "22:00 ~ 다음 날 06:00" },
  ],

  // 옵션을 추가할 때 아래 형식 중 하나를 복사해 options 안에 한 줄씩 넣으세요.
  // 가격은 부가세 제외 원 단위 숫자로 적고, 각 줄 끝에 쉼표를 붙입니다.
  // category는 2단계 분류명입니다. 생략하면 기타 옵션으로 표시됩니다.
  // { category: "기타 장비", name: "추가 장비", price: 30000, unit: "대" },  // 수량 선택
  // 체크박스 이름 아래에 설명을 표시하려면 description을 추가하세요. 생략해도 됩니다.
  // { name: "추가 작업", description: "작업 설명", price: 50000 },
  // { name: "맞춤 구성" },                          // 별도 상담 (합계 제외)
  // types로 나눈 옵션은 기본 제공분을 포함해 같은 브랜드의 max를 공유합니다.
  options: [
    { category: "무선 마이크", name: "젠하이저 무선", types: ["핸드마이크", "핀마이크"], price: 40000, unit: "채널", stock: "sennheiser" },
    { category: "무선 마이크", name: "와츠 무선", types: ["핸드마이크", "핀마이크"], price: 35000, unit: "채널", stock: "wattspro" },
    // 별도 상담 장비는 기본 구성의 항목명으로 수량을 집계합니다.
    { category: "스피커· 우퍼", name: "메인 스피커", stock: "main", unit: "대", consult: true },
    { category: "스피커· 우퍼", name: "서브우퍼", stock: "subwoofer", unit: "대", consult: true },
    { category: "모니터· 인이어", name: "모니터 스피커", price: 50000, unit: "대", stock: "monitor" },
    { category: "모니터· 인이어", name: "유선 인이어 모니터 앰프 (3.5mm 이어폰 개인 지참)", price: 7000, unit: "대", stock: "iem" },
    { category: "유선 마이크", name: "다이나믹 유선 마이크", price: 10000, unit: "대", stock: "dynamic" },
    { category: "유선 마이크", name: "컨덴서 유선 마이크", price: 12000, unit: "대", stock: "condenser" },
    { category: "시간 연장· 현장 답사", name: "시간 연장", price: 50000, unit: "시간", stock: "overtime", max: 4 },
		{ category: "스탠드 · 기타 장비", name: "마이크 스탠드", price: 3000, unit: "대", stock: "stand" },
    { category: "스탠드 · 기타 장비", name: "가정용 노래방 시스템", karaoke: true, description: "TJ TKR-360CK + d'com MAX3 2채널 무선 마이크", price: 150000, applyOnSelect: true },
    { category: "시간 연장· 현장 답사", name: "사전 현장 답사", guideToTravel: true },
    { name: "전날 설치· 익일 철수" },
    { name: "장비 대여 연장" },
    { name: "추가 차량 운행" },
    { name: "30미터 이상 장거리 배선" },
    { name: "발전기" },
    { name: "방수시설· 특수 설비" },
    { name: "라이브 녹음" },
    { name: "영상 송출" },
    { name: "악기 및 앰프" },
    { name: "보면대" },
    { name: "조명" },

  ],
};

// 기본 제공 수량과 추가 수량은 동일한 재고에서 차감합니다.
(() => {
  // 문의 페이지는 출장비 설정만 사용하므로 장비 목록을 불러오지 않습니다.
  const stock = window.equipmentStock;
  if (!stock) return;
  const config = window.estimateConfig;
  for (const option of config.options) {
    if (!option.stock || option.stock === "overtime") continue;
    option.max = stock[option.stock] ?? 0;
  }
  // 반주기 1대와 무선 마이크 2대가 있어야 한 세트를 제공할 수 있습니다.
  if (!(stock.karaoke >= 1 && stock.karaokeMic >= 2)) {
    config.options = config.options.filter(option => !option.karaoke);
  }
  for (const service of Object.values(config.services)) {
    const missing = (service.equipment || []).filter(entry => {
      if (!Array.isArray(entry) || !entry[2]) return false;
      const code = entry[2];
      return entry[3] > (stock[code] ?? 0);
    });
    if (missing.length) service.stockNotice = missing.map(entry => entry[1]).join(", ") + " 기본 수량 부족";
  }
})();
