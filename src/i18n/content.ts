export type Lang = "en" | "ja";

export const GITHUB_URL = "https://github.com/moririi";
export const LINKEDIN_URL = "https://www.linkedin.com/in/morikageshinji/";

type Entry = {
  id: string;
  kind: "work" | "edu";
  date: string;
  org: string;
  role: string;
  logo?: string;
  photo?: string;
  photoAlt?: string;
  /** object-position for a photo whose subject is off-centre */
  photoPos?: string;
  points: string[];
};

type Project = {
  id: string;
  /** mono meta line under the name: course code or event, and context */
  code: string;
  name: string;
  tagline: string;
  body: string;
  points: string[];
  stack: string[];
  repo: string;
  live?: string;
  video?: string;
};

export type Dict = {
  nav: { about: string; journey: string; projects: string; skills: string; contact: string; menu: string; close: string; skip: string };
  langLabel: string;
  intro: { label: string; hint: string; enter: string; skip: string };
  hero: {
    name: string[];
    nameJa: string[];
    lead: string;
    primary: string;
    secondary: string;
    terminal: { title: string; comment: string; install: string; proceed: string; lines: [string, string][] };
    scroll: string;
  };
  about: {
    title: string;
    titleMute: string;
    body: string[];
    facts: { k: string; v: string }[];
    offTitle: string;
    off: { glyph: string; label: string; note: string }[];
    photoAlt: string;
  };
  journey: {
    title: string;
    titleMute: string;
    work: string;
    edu: string;
    entries: Entry[];
  };
  /** the Venn interlude before the projects: three rings and the line in their overlap */
  orbit: { title: [string, string] };
  projects: {
    title: string;
    titleMute: string;
    repo: string;
    live: string;
    watch: string;
    /** name of the progress bar under the pinned showcase */
    progress: string;
    items: Project[];
    rider: { home: string; building: string };
    /** alt text for the screenshot of the running HTPRS analytics page */
    htprs: string;
  };
  skills: {
    title: string;
    titleMute: string;
    rows: { label: string }[];
    hint: string;
  };
  contact: {
    title: string[];
    body: string;
    github: string;
    linkedin: string;
    top: string;
    built: string;
  };
};

const en: Dict = {
  nav: { about: "About", journey: "Journey", projects: "Projects", skills: "Skills", contact: "Contact", menu: "Open menu", close: "Close menu", skip: "Skip to content" },
  langLabel: "Language",
  intro: { label: "Intro", hint: "Press Enter ↵ to begin", enter: "Enter", skip: "Skip intro" },
  hero: {
    name: ["Morikage", "Shinji"],
    nameJa: ["森蔭", "新二"],
    lead: "I'm Shin, a Software Engineering student at SIT in Singapore. I build things that run on everything from a 48 MHz handheld to a Flask server with an AI in the loop, and I test them like a former QA engineer.",
    primary: "See my projects",
    secondary: "GitHub",
    terminal: {
      title: "shinji@morikage — zsh",
      comment: "# best viewed with curiosity",
      install: "Need to install the following packages:",
      proceed: "Ok to proceed? (y)",
      lines: [
        ["Student", "Software Engineering · SIT"],
        ["Shipped", "TinyBoy Arena · HTPRS"],
        ["Tested", "OCBC · Tricentis Tosca"],
        ["Served", "SAF Medical Corps · Medic"],
        ["Fuelled", "food · gym · anime"],
      ],
    },
    scroll: "Scroll",
  },
  about: {
    title: "Hi, I'm Shin",
    titleMute: "Software Engineering student at SIT",
    body: [
      "I studied IT at Republic Polytechnic, wrote test automation for OCBC's apps, then served my National Service as a medic. Now I'm back in code at the Singapore Institute of Technology.",
      "I like the full stack of a problem: the firmware, the server, the screen someone actually touches, and the tests that prove it works.",
    ],
    facts: [
      { k: "Based in", v: "Singapore" },
      { k: "Studying", v: "Software Engineering, SIT" },
      { k: "Before", v: "QA at OCBC · Medic in the SAF" },
    ],
    offTitle: "Off the clock",
    off: [
      { glyph: "食", label: "Food", note: "Will cross the island for a good bowl." },
      { glyph: "鍛", label: "Gym", note: "Consistency over ego lifts." },
      { glyph: "アニメ", label: "Anime", note: "Always mid-season on something." },
    ],
    photoAlt: "Shin holding a camera on a rooftop above Tokyo",
  },
  journey: {
    title: "The path so far",
    titleMute: "Code, banking QA, a medic's kit, and back to code",
    work: "Work",
    edu: "Education",
    entries: [
      {
        id: "sit",
        kind: "edu",
        date: "Now",
        org: "Singapore Institute of Technology",
        role: "Software Engineering",
        logo: "/logos/sit.jpg",
        photo: "/photos/hackrift-2026.jpg",
        photoAlt: "Team LARPis Lazuli and other teams holding their certificates at HackRift 2026",
        photoPos: "50% 62%",
        points: [
          "Led team LARPis Lazuli at HackRift 2026, where we built Rider Copilot for delivery riders.",
          "Team projects across embedded systems, Python and AI integration, including TinyBoy Arena and HTPRS.",
        ],
      },
      {
        id: "saf",
        kind: "work",
        date: "Aug 2024 — Completed",
        org: "Singapore Armed Forces",
        role: "Service Medic",
        logo: "/logos/saf.png",
        photo: "/photos/saf-medic.jpg",
        photoAlt: "Shin with fellow medics outside SAF Medical Corps headquarters",
        points: [
          "Gave camp patients care on every shift: dispensing medication, blood draws, vaccinations and wound treatment.",
          "Supported doctors during medical procedures and emergencies.",
        ],
      },
      {
        id: "ocbc",
        kind: "work",
        date: "Mar 2023 — May 2024",
        org: "OCBC",
        role: "Test Automation Engineer",
        logo: "/logos/ocbc.png",
        photo: "/photos/ocbc.jpg",
        photoAlt: "Shin with the OCBC Future Smart cohort at Grow Your Way: Expedition 2023",
        points: [
          "Tested mobile and web banking software; wrote and documented test cases against user stories.",
          "Built automation scripts in Tricentis Tosca and ran regression testing before releases.",
        ],
      },
      {
        id: "rp",
        kind: "edu",
        date: "2021 — 2024",
        org: "Republic Polytechnic",
        role: "Diploma in Information Technology",
        logo: "/logos/rp.png",
        photo: "/photos/rp-grad.jpg",
        photoAlt: "Shin in graduation robes with classmates and a lecturer at Republic Polytechnic",
        points: ["Computer systems, software development, networking and cybersecurity."],
      },
      {
        id: "sgs",
        kind: "edu",
        date: "2016 — 2020",
        org: "Serangoon Garden Secondary School",
        role: "N and O Levels",
        logo: "/logos/sgs.png",
        points: ["N Level certificate in Secondary 4, then O Level certificate in Secondary 5."],
      },
    ],
  },
  orbit: {
    title: ["Firmware, servers, screens:", "I build where they overlap"],
  },
  projects: {
    title: "Three recent builds",
    titleMute: "A copilot for delivery riders, a pocket FPS and a helpdesk that sorts itself",
    repo: "View the code",
    live: "Try it live",
    watch: "Play the demo",
    progress: "Projects",
    items: [
      {
        id: "ridercopilot",
        code: "HackRift 2026 · Team lead",
        name: "Rider Copilot",
        tagline: "Maps get riders to the building. Rider Copilot gets them to the door",
        body: "A web app that tells delivery riders a building's rules before they arrive: where to park, whether they can ride in, which lift lobby to use. After each drop-off, a 5-second voice tip in any language becomes a structured rule through Gemini, and nothing is saved until a rider confirms it.",
        points: [
          "Voice tips and sign photos become rules",
          "Ride mode reads the briefing as you slow down",
          "English, Malay and Chinese, no login",
          "Any Singapore address through OneMap",
        ],
        stack: ["Next.js", "Gemini", "Supabase", "PostGIS", "OneMap"],
        repo: "https://github.com/moririi/Hackrift-LARPis-Lazuli",
        live: "https://ridercopilot-sg.vercel.app",
      },
      {
        id: "tinyboy",
        code: "ICT1011 · SIT",
        name: "TinyBoy Arena",
        tagline: "A pocket multiplayer FPS on a 96×64 screen",
        body: "A raycast 3D maze shooter running on a TinyScreen+ with a 48 MHz chip and about 32 KB of RAM. Two handhelds duel over Bluetooth Low Energy while a laptop records the match, phones referee it live and a Telegram bot posts the results.",
        points: ["Raycaster at ~30–40 FPS", "1v1 over BLE, 10 packets a second", "Live dashboard and referee on any phone", "3D-printed arcade cabinet"],
        stack: ["C++", "Arduino", "Python", "WebSocket", "BLE"],
        repo: "https://github.com/moririi/ICT1011",
        video: "vlQPMvbvyPE",
      },
      {
        id: "htprs",
        code: "INF1103 · SIT",
        name: "HTPRS",
        tagline: "A helpdesk that sorts its own tickets",
        body: "A ticket prioritisation and routing system for a bank's IT helpdesk. It screens for prompt injection, redacts NRIC and card numbers, asks Gemini for category and severity, then scores the ticket P1 to P5 and sends it to Cyber, HR, Finance or Infra.",
        points: ["Prompt-injection screening", "PII redaction before the AI", "Rubric scoring P1–P5", "Dashboard and analytics"],
        stack: ["Python", "Flask", "Gemini", "SQLite", "Docker"],
        repo: "https://github.com/JCSE03/INF1103-Project-P9-G1",
      },
    ],
    rider: {
      home: "Rider Copilot home screen: search for the building you are delivering to, with a rider-friendly score for each",
      building: "Rider Copilot page for The Coralis: score 92, one hassle to know, and a briefing you can play",
    },
    htprs:
      "HTPRS analytics page: 19 tickets, 8 urgent, 87% average AI confidence, an AI summary button and a table of tickets at risk of missing their target time",
  },
  skills: {
    title: "Tools I've shipped with",
    titleMute: "Drag to spin it, or hover to slow it down",
    rows: [{ label: "Languages" }, { label: "Web & frameworks" }, { label: "Tools & platforms" }],
    hint: "Drag",
  },
  contact: {
    title: ["Let's build", "something"],
    body: "Looking for internships and team projects. See what I'm working on at GitHub, or message me on LinkedIn.",
    github: "github.com/moririi",
    linkedin: "in/morikageshinji",
    top: "Back to top",
    built: "Built with React, GSAP and Lenis.",
  },
};

const ja: Dict = {
  nav: { about: "自己紹介", journey: "経歴", projects: "制作", skills: "スキル", contact: "連絡", menu: "メニューを開く", close: "メニューを閉じる", skip: "本文へ移動" },
  langLabel: "言語",
  intro: { label: "イントロ", hint: "Enter ↵ で開始", enter: "入る", skip: "イントロをスキップ" },
  hero: {
    name: ["Morikage", "Shinji"],
    nameJa: ["森蔭", "新二"],
    lead: "シンガポール工科大学(SIT)でソフトウェア工学を学ぶシンです。48MHzの携帯ゲーム機から、AIを組み込んだFlaskサーバーまで作っています。元QAエンジニアらしく、テストまでしっかり。",
    primary: "制作物を見る",
    secondary: "GitHub",
    terminal: {
      title: "shinji@morikage — zsh",
      comment: "# 好奇心と一緒にどうぞ",
      install: "次のパッケージをインストールします:",
      proceed: "続行しますか? (y)",
      lines: [
        ["在学", "ソフトウェア工学 · SIT"],
        ["制作", "TinyBoy Arena · HTPRS"],
        ["検証", "OCBC · Tricentis Tosca"],
        ["兵役", "SAF 衛生部隊 · 衛生兵"],
        ["燃料", "グルメ · ジム · アニメ"],
      ],
    },
    scroll: "スクロール",
  },
  about: {
    title: "シンです",
    titleMute: "SITでソフトウェア工学を学んでいます",
    body: [
      "リパブリック・ポリテクニックでITを学び、OCBC銀行のアプリのテスト自動化を担当。その後、兵役では衛生兵として勤務しました。今はシンガポール工科大学(SIT)で再びコードに向き合っています。",
      "ファームウェア、サーバー、実際に触れる画面、そしてそれが動くことを証明するテスト。問題の全レイヤーに関わるのが好きです。",
    ],
    facts: [
      { k: "拠点", v: "シンガポール" },
      { k: "専攻", v: "ソフトウェア工学 (SIT)" },
      { k: "これまで", v: "OCBCでQA · SAFで衛生兵" },
    ],
    offTitle: "オフの日は",
    off: [
      { glyph: "食", label: "グルメ", note: "美味しい一杯のためなら島の端まで。" },
      { glyph: "鍛", label: "ジム", note: "見栄より継続。" },
      { glyph: "アニメ", label: "アニメ", note: "いつも何かを今期視聴中。" },
    ],
    photoAlt: "東京の展望台でカメラを持つシン",
  },
  journey: {
    title: "これまでの道のり",
    titleMute: "コード、銀行のQA、衛生兵、そして再びコードへ",
    work: "職歴",
    edu: "学歴",
    entries: [
      {
        id: "sit",
        kind: "edu",
        date: "現在",
        org: "シンガポール工科大学 (SIT)",
        role: "ソフトウェア工学",
        logo: "/logos/sit.jpg",
        photo: "/photos/hackrift-2026.jpg",
        photoAlt: "HackRift 2026 で賞状を手にするチーム LARPis Lazuli と他のチーム",
        photoPos: "50% 62%",
        points: [
          "HackRift 2026 でチーム LARPis Lazuli のリーダーとして、配達ライダー向けの Rider Copilot を制作。",
          "組み込み、Python、AI連携のチーム制作。TinyBoy Arena や HTPRS など。",
        ],
      },
      {
        id: "saf",
        kind: "work",
        date: "2024年8月 — 満了",
        org: "シンガポール国軍 (SAF)",
        role: "衛生兵",
        logo: "/logos/saf.png",
        photo: "/photos/saf-medic.jpg",
        photoAlt: "SAF衛生部隊本部の前で仲間の衛生兵と並ぶシン",
        points: ["基地内の患者対応:投薬、採血、予防接種、創傷処置。", "医療処置や緊急時に軍医をサポート。"],
      },
      {
        id: "ocbc",
        kind: "work",
        date: "2023年3月 — 2024年5月",
        org: "OCBC銀行",
        role: "テスト自動化エンジニア",
        logo: "/logos/ocbc.png",
        photo: "/photos/ocbc.jpg",
        photoAlt: "OCBC Future Smart の仲間と Grow Your Way: Expedition 2023 に参加するシン",
        points: [
          "モバイル・Webバンキングのテスト。ユーザーストーリーに沿ったテストケースを作成・文書化。",
          "Tricentis Tosca で自動化スクリプトを作成し、リリース前の回帰テストを実施。",
        ],
      },
      {
        id: "rp",
        kind: "edu",
        date: "2021 — 2024",
        org: "リパブリック・ポリテクニック",
        role: "情報技術ディプロマ",
        logo: "/logos/rp.png",
        photo: "/photos/rp-grad.jpg",
        photoAlt: "リパブリック・ポリテクニックの卒業式でガウン姿のシンと同級生、講師",
        points: ["コンピューターシステム、ソフトウェア開発、ネットワーク、サイバーセキュリティ。"],
      },
      {
        id: "sgs",
        kind: "edu",
        date: "2016 — 2020",
        org: "セラングーン・ガーデン中等学校",
        role: "Nレベル・Oレベル",
        logo: "/logos/sgs.png",
        points: ["中等4年でNレベル、中等5年でOレベルを取得。"],
      },
    ],
  },
  orbit: {
    title: ["ファームウェア、サーバー、画面。", "その重なりで作っています"],
  },
  projects: {
    title: "最近の3つの制作",
    titleMute: "配達ライダーの副操縦士、ポケット対戦FPS、自分で仕分けるヘルプデスク",
    repo: "コードを見る",
    live: "実際に試す",
    watch: "デモを再生",
    progress: "制作",
    items: [
      {
        id: "ridercopilot",
        code: "HackRift 2026 · チームリーダー",
        name: "Rider Copilot",
        tagline: "地図は建物まで。Rider\u00a0Copilot はその先のドアまで",
        body: "配達ライダーに、到着前に建物のルールを伝えるWebアプリ。どこに停めるか、バイクで入れるか、どのエレベーターロビーを使うか。配達後に話す5秒の音声メモを Gemini がルールに整理し、ライダーが確認して初めて保存されます。",
        points: [
          "音声メモや掲示の写真からルールを作成",
          "減速するとライドモードが案内を読み上げ",
          "英語・マレー語・中国語、ログイン不要",
          "OneMap でシンガポールの全住所に対応",
        ],
        stack: ["Next.js", "Gemini", "Supabase", "PostGIS", "OneMap"],
        repo: "https://github.com/moririi/Hackrift-LARPis-Lazuli",
        live: "https://ridercopilot-sg.vercel.app",
      },
      {
        id: "tinyboy",
        code: "ICT1011 · SIT",
        name: "TinyBoy Arena",
        tagline: "96×64画面のポケット対戦FPS",
        body: "48MHz・RAM約32KBの TinyScreen+ 上で動くレイキャスト方式の3D迷路シューター。2台がBluetooth Low Energyで対戦し、ノートPCが試合を記録、スマホがライブで審判、Telegramボットが結果を投稿します。",
        points: ["約30〜40FPSのレイキャスター", "BLEで毎秒10パケットの1対1", "スマホでライブ観戦・審判", "3Dプリントのミニ筐体"],
        stack: ["C++", "Arduino", "Python", "WebSocket", "BLE"],
        repo: "https://github.com/moririi/ICT1011",
        video: "vlQPMvbvyPE",
      },
      {
        id: "htprs",
        code: "INF1103 · SIT",
        name: "HTPRS",
        tagline: "チケットを自分で仕分けるヘルプデスク",
        body: "銀行のITヘルプデスク向けチケット優先度付け・振り分けシステム。プロンプトインジェクションを検知し、NRICやカード番号を伏せ字にしてから Gemini にカテゴリと深刻度を判定させ、P1〜P5で採点して Cyber・HR・Finance・Infra へ振り分けます。",
        points: ["プロンプトインジェクション検知", "AI送信前の個人情報マスク", "ルーブリックでP1〜P5を採点", "ダッシュボードと分析"],
        stack: ["Python", "Flask", "Gemini", "SQLite", "Docker"],
        repo: "https://github.com/JCSE03/INF1103-Project-P9-G1",
      },
    ],
    rider: {
      home: "Rider Copilot のホーム画面:配達先の建物を検索し、ライダーにとっての使いやすさのスコアを確認",
      building: "Rider Copilot の The Coralis のページ:スコア92、注意点、再生できる案内",
    },
    htprs: "HTPRS の分析画面:チケット19件、緊急8件、AI平均信頼度87%、AI要約ボタン、目標時間を超えそうなチケットの一覧",
  },
  skills: {
    title: "使ってきたツール",
    titleMute: "ドラッグで回せて、ホバーで減速します",
    rows: [{ label: "言語" }, { label: "Web・フレームワーク" }, { label: "ツール・環境" }],
    hint: "ドラッグ",
  },
  contact: {
    title: ["一緒に", "作りましょう"],
    body: "インターンやチーム制作の機会を探しています。今取り組んでいることは GitHub で見られます。連絡は LinkedIn からどうぞ。",
    github: "github.com/moririi",
    linkedin: "in/morikageshinji",
    top: "トップへ戻る",
    built: "React・GSAP・Lenis で制作。",
  },
};

export const dicts: Record<Lang, Dict> = { en, ja };

export type Skill = { name: string; icon?: string };

export const skillRows: Skill[][] = [
  [
    { name: "TypeScript", icon: "typescript" },
    { name: "JavaScript", icon: "javascript" },
    { name: "Python", icon: "python" },
    { name: "Java", icon: "java" },
    { name: "C++", icon: "cplusplus" },
    { name: "HTML", icon: "html5" },
    { name: "CSS", icon: "css3" },
  ],
  [
    { name: "React", icon: "react" },
    { name: "Next.js", icon: "nextjs" },
    { name: "Node.js", icon: "nodejs" },
    { name: "Tailwind CSS", icon: "tailwindcss" },
    { name: "Sass", icon: "sass" },
    { name: "Flask", icon: "flask" },
    { name: "Vite", icon: "vitejs" },
  ],
  [
    { name: "Git", icon: "git" },
    { name: "GitHub", icon: "github" },
    { name: "Docker", icon: "docker" },
    { name: "VS Code", icon: "vscode" },
    { name: "Figma", icon: "figma" },
    { name: "Arduino", icon: "arduino" },
    { name: "MySQL", icon: "mysql" },
    { name: "SQLite", icon: "sqlite" },
    { name: "Tricentis Tosca" },
  ],
];
