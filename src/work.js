// The projects in the "Work" showcase. `sign` is what the flip-dot strip spells
// (Latin capitals only). `sample: true` marks real systems whose screenshots
// hold made-up names and numbers, because the real data is private.
import { links } from './content.js';

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const projects = [
  {
    id: 'pos',
    sign: 'BOS POS',
    post: 'pos-offline',
    icon: icon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 8h5M7 11.5h3M16 8h1M16 11.5h1"/>'),
    stack: ['Electron', 'React', 'Tailwind CSS', 'Zustand', 'Playwright'],
    shots: ['pos-goods', 'pos-offline', 'pos-paid', 'pos-dark'],
    links: [],
    en: {
      name: 'BOS POS',
      kind: 'Touch-screen point of sale for gas stations',
      text: 'Fuel and shop goods are sold from one screen, with several bills open at once. It takes cash, transfers, cards, credit and coupons. If the internet drops, selling goes on and the bills are sent when the line is back.',
      captions: ['Selling shop goods', 'Offline: bills wait in a queue', 'Change and receipt after payment', 'Dark theme'],
    },
    th: {
      name: 'BOS POS',
      kind: 'ระบบขายหน้าร้านจอสัมผัสสำหรับปั๊มน้ำมัน',
      text: 'ขายทั้งน้ำมันและสินค้าหน้าร้านจากจอเดียว เปิดหลายบิลพร้อมกันได้ รับเงินสด โอน บัตร เงินเชื่อ และคูปอง เน็ตหลุดก็ขายต่อได้ แล้วส่งบิลให้เองเมื่อเน็ตกลับมา',
      captions: ['หน้าขายสินค้า', 'ตอนเน็ตหลุด บิลรอส่งอยู่ในคิว', 'เงินทอนและใบเสร็จหลังรับเงิน', 'ธีมมืด'],
    },
    sample: true,
  },
  {
    id: 'office',
    sign: 'BACK OFFICE',
    post: 'back-office',
    icon: icon('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    stack: ['React', 'Mantine', 'NestJS', 'PostgreSQL', 'Drizzle ORM', 'Docker'],
    shots: ['office-pumps', 'office-alerts', 'office-report'],
    links: [],
    en: {
      name: 'BOS back office',
      kind: 'Web app that runs the station behind the counter',
      text: 'The dashboard opens with what needs attention: a locked nozzle, a pump that was filled but not paid, a customer close to the credit limit. Below that are the forecourt, tank levels and 20+ reports.',
      captions: ['Forecourt and tank levels', 'What needs attention comes first', 'A daily sales report, ready to print'],
    },
    th: {
      name: 'BOS หลังบ้าน',
      kind: 'เว็บแอปที่ดูแลปั๊มอยู่หลังเคาน์เตอร์',
      text: 'เปิดแดชบอร์ดมาเจอเรื่องที่ต้องจัดการก่อน เช่น หัวจ่ายที่ถูกล็อก ตู้ที่เติมเสร็จแต่ยังไม่รับชำระ หรือลูกค้าที่ใช้วงเงินใกล้เต็ม ถัดลงมาเป็นผังลานจ่าย ระดับน้ำมันในถัง และรายงานกว่า 20 แบบ',
      captions: ['ผังลานจ่ายและระดับน้ำมันในถัง', 'เรื่องที่ต้องจัดการขึ้นก่อน', 'รายงานยอดขายรายวัน พร้อมพิมพ์'],
    },
    sample: true,
  },
  {
    id: 'mobile',
    sign: 'BOS MOBILE',
    post: 'back-office',
    icon: icon('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    stack: ['React', 'TypeScript', 'Vite', 'Capacitor'],
    shots: ['mobile-owner', 'mobile-dark'],
    links: [],
    en: {
      name: 'BOS Mobile',
      kind: 'The same station data on a phone',
      text: 'Owners check sales across every branch, stock staff see what is left in the tanks and on the shelf, and anyone can ask the AI assistant. Each person sees only what their role allows.',
      captions: ['Sales, AI chat and stock', 'Dark theme'],
    },
    th: {
      name: 'BOS Mobile',
      kind: 'ข้อมูลปั๊มชุดเดียวกัน บนมือถือ',
      text: 'เจ้าของดูยอดขายได้ทุกสาขา เจ้าหน้าที่คลังดูน้ำมันและสินค้าที่เหลือ และถามผู้ช่วย AI ได้ แต่ละคนเห็นเฉพาะข้อมูลตามสิทธิ์ของตัวเอง',
      captions: ['ยอดขาย แชต AI และสต็อก', 'ธีมมืด'],
    },
    sample: true,
  },
  {
    id: 'kodkhai',
    sign: 'KODKHAI',
    post: 'kodkhai',
    icon: icon('<path d="M4 9.5L5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M9 20v-4h6v4"/>'),
    stack: ['Cloudflare Workers', 'Durable Objects', 'SQLite', 'WebSocket', 'JavaScript', 'three.js'],
    shots: ['kk-home', 'kk-counter', 'kk-kitchen', 'kk-tables'],
    links: [['live', links.kodkhai]],
    en: {
      name: 'KodKhai',
      kind: 'Restaurant point of sale that shops sign up for themselves',
      text: 'Tap the dishes and press sell. The kitchen gets its slip, the customer gets a receipt, and the day’s total adds itself up. Tables keep an open bill, and guests can order by QR code, with the shop approving each order first. It grew out of the order board further down this page.',
      captions: ['The live site opens with a 3D counter', 'Taking an order', 'Orders waiting in the kitchen', 'Which tables are free, and what the others owe'],
    },
    th: {
      name: 'กดขาย',
      kind: 'ระบบ POS ร้านอาหาร ที่ร้านสมัครใช้เองได้',
      text: 'แตะเมนูแล้วกดขาย ครัวได้ใบสั่ง ลูกค้าได้ใบเสร็จ ยอดวันนี้บวกให้เอง โต๊ะที่นั่งทานสั่งเพิ่มลงบิลเดิมได้ และลูกค้าสแกน QR สั่งเองได้โดยร้านกดรับก่อน ต่อยอดมาจากระบบออเดอร์รวมด้านล่าง',
      captions: ['หน้าแรกของเว็บจริง เปิดด้วยเคาน์เตอร์ 3 มิติ', 'ลงออเดอร์หน้าร้าน', 'ออเดอร์ที่ครัวกำลังทำ', 'โต๊ะไหนว่าง โต๊ะไหนค้างเท่าไร'],
    },
    sample: true,
  },
  {
    id: 'kodkhai-office',
    sign: 'SHOP OFFICE',
    post: 'kodkhai',
    icon: icon('<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2L12 3z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/><path d="M8 5.1l8 4.3"/>'),
    stack: ['JavaScript', 'Durable Objects', 'SQLite', 'Role-based access'],
    shots: ['kk-sum', 'kk-stock', 'kk-spend', 'kk-people', 'kk-admin'],
    links: [],
    en: {
      name: 'KodKhai back office',
      kind: 'Sales, stock, spending and staff',
      text: 'Owners see the week’s sales, what to buy next and what the month has cost. Staff sign in with their own account and can sell, but the sales totals stay closed to them. A separate console looks after all the shops: it extends or pauses one and issues new passwords, and it cannot open anyone’s orders or sales.',
      captions: ['Seven days of sales against the week before', 'Stock, with a list of what to buy', 'What the month has cost', 'Staff accounts', 'The console that looks after every shop'],
    },
    th: {
      name: 'กดขาย หลังบ้าน',
      kind: 'ยอดขาย สต็อก รายจ่าย และพนักงาน',
      text: 'เจ้าของร้านเห็นยอดขาย ของที่ต้องซื้อ และรายจ่ายทั้งเดือน พนักงานใช้บัญชีของตัวเอง ขายได้แต่ดูยอดขายไม่ได้ อีกหน้าไว้ดูแลทุกร้านในระบบ ต่อเวลา พักร้าน หรือตั้งรหัสผ่านใหม่ได้ แต่เปิดดูออเดอร์และยอดขายไม่ได้',
      captions: ['ยอดขาย 7 วัน เทียบกับสัปดาห์ก่อน', 'ของในร้าน พร้อมรายการต้องซื้อ', 'รายจ่ายทั้งเดือน', 'บัญชีพนักงาน', 'หน้าดูแลทุกร้านในระบบ'],
    },
    sample: true,
  },
  {
    id: 'orders',
    sign: 'ALL ORDERS',
    post: 'orders-one-screen',
    icon: icon('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9.5 8h5M9.5 12h5"/>'),
    stack: ['Cloudflare Workers', 'D1', 'Chrome extension', 'JavaScript'],
    shots: ['orders-board', 'orders-pos', 'orders-sum'],
    links: [],
    en: {
      name: 'All orders, one screen',
      kind: 'Order board and counter sales for a restaurant',
      text: 'Grab, Shopee, LINE MAN and walk-in orders hang on one rail. Kitchen slips print on a 58 mm printer, and the summary shows what the shop keeps after platform fees.',
      captions: ['The order rail', 'Taking a walk-in order', 'Sales by channel, after fees'],
    },
    th: {
      name: 'ออเดอร์รวม',
      kind: 'จอรวมออเดอร์และขายหน้าร้าน สำหรับร้านอาหาร',
      text: 'ออเดอร์จาก Grab, Shopee, LINE MAN และหน้าร้านขึ้นราวเดียวกัน ใบครัวพิมพ์ออกเครื่อง 58 มม. และหน้าสรุปบอกว่าหักค่า GP แล้วร้านเหลือเงินเท่าไหร่',
      captions: ['ราวออเดอร์', 'ลงออเดอร์หน้าร้าน', 'ยอดขายแยกช่องทาง หลังหักค่า GP'],
    },
    sample: true,
  },
  {
    id: 'sps',
    sign: 'SPS PROPERTY',
    post: 'sps-property',
    icon: icon('<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>'),
    stack: ['React', 'Next.js', 'Firebase', 'Longdo Map', 'Messenger', 'OpenRouter LLM'],
    shots: ['sps-list', 'sps-home', 'sps-phone'],
    links: [['live', links.spsLive], ['source', links.spsNext]],
    en: {
      name: 'SPS Property',
      kind: 'Property listings for a team in Chonburi. Freelance, 2020 to present',
      text: 'Customers search homes, see them on a map and save favourites. Staff manage listings, leads and articles from an admin back office, and a Messenger chatbot answers first questions.',
      captions: ['Listings beside the map', 'Search and newest homes', 'The same list on a phone'],
    },
    th: {
      name: 'SPS Property',
      kind: 'เว็บประกาศอสังหาฯ ของทีมในชลบุรี งานฟรีแลนซ์ 2563 ถึงปัจจุบัน',
      text: 'ลูกค้าค้นหาบ้าน ดูตำแหน่งบนแผนที่ และบันทึกรายการโปรดได้ ทีมงานจัดการประกาศ ลูกค้าที่สนใจ และบทความจากระบบหลังบ้าน มีแชตบอตบน Messenger ช่วยตอบคำถามแรก',
      captions: ['รายการประกาศคู่กับแผนที่', 'ค้นหาและบ้านล่าสุด', 'หน้าเดียวกันบนมือถือ'],
    },
  },
  {
    id: 'bcp',
    sign: 'BCP MEDIA',
    post: 'bcp-3d-colours',
    icon: icon('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
    stack: ['WordPress', 'PHP', 'three.js', 'anime.js'],
    shots: ['bcp-3d', 'bcp-home', 'bcp-colours'],
    links: [['live', 'https://bcpmediacomposite.com']],
    en: {
      name: 'BCP Media Composite',
      kind: 'WordPress site for a cladding panel supplier',
      text: 'I built the theme and a plugin with three 3D blocks. Visitors pick a panel colour, see it on a building they can turn, then copy the code or send it on LINE.',
      captions: ['Trying a colour on a 3D building', 'Home page', 'Colours and finishes'],
    },
    th: {
      name: 'BCP Media Composite',
      kind: 'เว็บ WordPress ของผู้จำหน่ายแผ่นอลูมิเนียมคอมโพสิต',
      text: 'ทำทั้งธีมและปลั๊กอินที่มีบล็อก 3 มิติ 3 แบบ ลูกค้าเลือกสีแผ่น เห็นบนอาคารที่หมุนดูได้ แล้วคัดลอกรหัสสีหรือส่งทาง LINE ต่อได้เลย',
      captions: ['ลองสีบนอาคาร 3 มิติ', 'หน้าแรก', 'สีและผิวสัมผัส'],
    },
  },
  {
    id: 'bpm',
    sign: 'BPM CREATIVE',
    post: 'bpm-creative',
    icon: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    stack: ['Astro', 'TypeScript', 'three.js', 'Cloudflare Workers'],
    shots: ['bpm-home', 'bpm-work', 'bpm-articles'],
    links: [['live', 'https://bpmsoftwarehouse.com/'], ['try', 'https://bpmsoftwarehouse.com/#work']],
    en: {
      name: 'BPM Creative',
      kind: 'Landing page, 13 services and 56 articles',
      text: 'An IT services site led by a 3D logo that turns as you scroll. Further down is a small coffee shop you can run yourself: sell a cup and the stock, the sales chart and the owner’s chat all follow. Each of the 56 article covers has its own layout, drawn in code.',
      captions: ['The 3D logo in the opening', 'A made-up coffee shop to try: one sale moves four systems', 'Article covers, each laid out differently'],
    },
    th: {
      name: 'BPM Creative',
      kind: 'หน้า landing, บริการ 13 หน้า และบทความ 56 เรื่อง',
      text: 'เว็บบริการไอทีที่เปิดด้วยโลโก้ 3 มิติซึ่งหมุนตามการเลื่อนหน้า ถัดลงมามีร้านกาแฟจำลองให้ลองขายเอง ขายหนึ่งแก้วแล้วสต็อก กราฟยอดขาย และแชตเจ้าของร้านขยับตามทันที ปกบทความทั้ง 56 เรื่องวาดด้วยโค้ดและจัดหน้าไม่ซ้ำกัน',
      captions: ['โลโก้ 3 มิติตอนเปิดเว็บ', 'ร้านกาแฟสมมติให้ลองขาย บิลเดียวขยับสี่ระบบ', 'ปกบทความ จัดหน้าไม่ซ้ำกัน'],
    },
  },
];

export const extras = [
  {
    shot: 'ijerd-home',
    href: links.ijerd,
    link: 'source',
    en: { name: 'iJerdTopup', text: 'A game top-up storefront in React, with products served from Firestore.' },
    th: { name: 'iJerdTopup', text: 'หน้าร้านเติมเกมด้วย React ดึงข้อมูลสินค้าจาก Firestore' },
  },
];

export const shotUrl = (name) => `shots/${name}.webp`;
