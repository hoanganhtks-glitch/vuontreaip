export type TimeOfDay = 'morning' | 'sunset';

/**
 * Tự động chọn ánh sáng theo giờ địa phương:
 * - 06:00 – 19:00: Sáng sớm ('morning')
 * - 19:00 – 06:00: Hoàng hôn ('sunset')
 */
export function getAutoTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  return hour >= 6 && hour < 19 ? 'morning' : 'sunset';
}

export type ZoneId =
  | 'cong-truong'
  | 'lop-vung'
  | 'lop-nang'
  | 'lop-thanh'
  | 'lop-ngoai-troi'
  | 'bep-an'
  | 'van-phong'
  | 'san-choi'
  | 'trung-bay';

export type ClassroomKey = 'lop-vung' | 'lop-nang' | 'lop-thanh' | 'lop-ngoai-troi';

export type WalkthroughNodeId = ZoneId | 'sanh-chinh';

export type NewsCategory = 'hoat-dong' | 'tuyen-sinh' | 'phu-huynh' | 'su-kien';

export interface SceneHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  story: string;
  detail?: string;
}

export interface WalkthroughAction {
  id: string;
  label: string;
  direction: 'forward' | 'left' | 'right' | 'up' | 'back' | 'inspect';
  x: number;
  y: number;
  targetNode?: WalkthroughNodeId;
  openZoneModal?: ZoneId;
  hint?: string;
}

export interface WalkthroughNode {
  id: WalkthroughNodeId;
  stepNumber: string;
  floorLabel: 'Ngoài sân · Tầng trệt' | 'Ngoài sân · Thứ 4 & Thứ 6' | 'Tầng trệt' | 'Tầng 2';
  name: string;
  shortLabel: string;
  subtitle: string;
  narration: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  primaryInspectZone?: ZoneId;
  primaryInspectLabel?: string;
  actions: WalkthroughAction[];
}

export interface CampusZone {
  id: ZoneId;
  order: string;
  name: string;
  shortLabel: string;
  subtitle: string;
  roleLine: string;
  floorLabel: string;
  image: string;
  modalImage?: string;
  imageAlt: string;
  imagePosition?: string;
  atmosphereNote: Record<TimeOfDay, string>;
  intro: string;
  hotspots: SceneHotspot[];
}

export interface ClassroomProfile {
  zoneId: ClassroomKey;
  name: string;
  ageRange: string;
  motto: string;
  summary: string;
  classSize: string;
  teacherRatio: string;
  monthlyFeeRange: string;
  methodFocus: string[];
  pillars: {
    title: string;
    description: string;
  }[];
  dailySchedule: {
    time: string;
    activity: string;
  }[];
  environmentNote: string;
}

export interface DailyMenu {
  dayKey: string;
  dayLabel: string;
  theme: string;
  meals: {
    slot: string;
    time: string;
    dish: string;
    nutritionNote: string;
  }[];
}

export interface PlaygroundItem {
  id: string;
  name: string;
  zoneTag: string;
  ageGroup: string;
  material: string;
  benefit: string;
  description: string;
  x: number;
  y: number;
}

export interface StudentArtwork {
  id: string;
  title: string;
  studentLabel: string;
  className: string;
  category: 'mau-nuoc' | 'sap-ong' | 'thu-cong';
  categoryLabel: string;
  story: string;
  palette: [string, string, string];
  motif: 'sun' | 'leaf' | 'house' | 'stream' | 'lantern' | 'flower';
}

export interface SchoolEventItem {
  id: string;
  title: string;
  seasonLabel: string;
  category: string;
  summary: string;
  highlights: string[];
  isFeatured?: boolean;
}

export interface CuratedNewsPost {
  id: string;
  title: string;
  summary: string;
  category: NewsCategory;
  facebookUrl: string;
  publishedLabel: string;
  isDefaultSeed?: boolean;
}

export const SCHOOL_INFO = {
  name: 'Vườn Trẻ AIP',
  fullName: 'Trường Mầm non Vườn Trẻ AIP',
  legalName: 'Công ty TNHH Phát triển Giáo dục AIP',
  philosophy: 'Giáo dục vì sự sống',
  inspiration: 'Cảm hứng Montessori & Steiner–Waldorf',
  address: 'Số 33 Đường số 1, Đỗ Thị Tặng, Khu phố 4, Phường Long Hoa, Thị xã Hòa Thành, Tỉnh Tây Ninh',
  shortAddress: '33 Đường số 1, Đỗ Thị Tặng, Long Hoa, Hòa Thành, Tây Ninh',
  hotline: '090 418 86 85',
  hotlineHref: 'tel:0904188685',
  email: 'Vuontreaip@gmail.com',
  websiteUrl: 'https://vuontreaip.edu.vn',
  facebookUrl: 'https://www.facebook.com/vuontreaip',
  mealFeePerDay: 80000,
  hoursLabel: 'Thứ 2 – Thứ 6 · 07:00 – 16:30',
};

/**
 * Bộ tranh màu nước dịu mắt phong cách Ghibli – Steiner vẽ tay nét mực mảnh trên giấy kem
 * bám sát video và ảnh thực tế của Trường Mầm non Vườn Trẻ AIP (có đầy đủ các cô và các bé).
 */
export const SCENE_MEDIA = {
  gateWelcome: '/src/assets/images/steiner_v2_gate_welcome_1797586198227.jpg',
  gateNoticeboard: '/src/assets/images/steiner_v2_gate_welcome_1797586198227.jpg',
  office: '/src/assets/images/steiner_v2_office_welcome_1797586197712.jpg',
  kitchen: '/src/assets/images/steiner_v2_kitchen_happy_1797586201277.jpg',
  classVung: '/src/assets/images/steiner_v3_lop_vung_wide_1797587112480.jpg',
  classNang: '/src/assets/images/steiner_v3_lop_nang_montessori_1797587117560.jpg',
  classThanh: '/src/assets/images/steiner_v3_lop_thanh_distinct_1797587121765.jpg',
  classOutdoor: '/src/assets/images/steiner_v2_outdoor_gallery_1797586207296.jpg',
  memoryGallery: '/src/assets/images/steiner_v3_luu_but_ky_niem_1797587124328.jpg',
  playground: '/src/assets/images/steiner_v3_san_choi_lively_1797587123023.jpg',
  lobby: '/src/assets/images/steiner_lobby_office_1797580809203.jpg',
} as const;

export const TIME_MODES: Record<
  TimeOfDay,
  {
    label: string;
    shortLabel: string;
    caption: string;
    timeHint: string;
  }
> = {
  morning: {
    label: 'Sáng sớm',
    shortLabel: 'Sáng sớm',
    caption: 'Nắng sớm dịu nhẹ loang trên trang màu nước Steiner, cô và bé tươi cười đón khách bước qua cổng số 33.',
    timeHint: '06:00 – 19:00 · Ánh sáng ban ngày tại Vườn Trẻ AIP',
  },
  sunset: {
    label: 'Hoàng hôn',
    shortLabel: 'Hoàng hôn',
    caption: 'Sắc chiều mật ong êm dịu phủ nhẹ lên bức tường vàng nhạt, sân cát trắng và tán cây rợp bóng.',
    timeHint: '19:00 – 06:00 · Ánh hoàng hôn ấm áp tại Vườn Trẻ AIP',
  },
};

/**
 * Lộ trình tham quan góc nhìn thứ nhất (First-Person Eye-Level Walkthrough)
 * bám sát từng bước chân từ cổng số 33, khu lưu bút, lớp học ngoài trời, sân chơi, sảnh mái kính, tầng trệt và lên tầng 2.
 */
export const WALKTHROUGH_NODES: Record<WalkthroughNodeId, WalkthroughNode> = {
  'cong-truong': {
    id: 'cong-truong',
    stepNumber: '01',
    floorLabel: 'Ngoài sân · Tầng trệt',
    name: 'Cổng Số 33 — Mời Khách Vào Vườn',
    shortLabel: 'Cổng Số 33',
    subtitle: 'Cô giáo và em bé mặc đồng phục xanh lá AIP tươi cười đón bạn vào khu vườn nhỏ',
    narration:
      'Chào mừng bạn ghé thăm Vườn Trẻ AIP! Ngay trước bức tường vàng dịu, cô giáo và bé nhỏ trong đồng phục xanh lá AIP đang vẫy tay mời bạn vào vườn: nhấn vào Bảng tin để đọc nhật ký Facebook, rẽ trái ghé Khu Lưu bút & Lớp học ngoài trời, đi thẳng vào Sảnh chính hoặc rẽ phải ra Sân chơi.',
    image: SCENE_MEDIA.gateWelcome,
    imageAlt: 'Tranh màu nước Steiner cô giáo và bé mặc đồng phục Vườn Trẻ AIP chào đón khách tại cổng số 33',
    primaryInspectZone: 'cong-truong',
    primaryInspectLabel: 'Ghé Bảng tin trường cùng cô & bé',
    actions: [
      {
        id: 'act-gate-board',
        label: 'Mời đọc Bảng tin',
        direction: 'inspect',
        x: 52,
        y: 58,
        openZoneModal: 'cong-truong',
        hint: 'Cô và bé mời bạn xem bảng tin & bài viết từ facebook.com/vuontreaip',
      },
      {
        id: 'act-gate-left-memory',
        label: 'Rẽ trái · Khu Lưu bút',
        direction: 'left',
        x: 16,
        y: 44,
        targetNode: 'trung-bay',
        hint: 'Khu Lưu bút & Kỷ niệm trưng bày tác phẩm của con dưới giàn hoa',
      },
      {
        id: 'act-gate-outdoor-class',
        label: 'Lớp Học Ngoài Trời (T4 & T6)',
        direction: 'left',
        x: 22,
        y: 76,
        targetNode: 'lop-ngoai-troi',
        hint: 'Lớp học nghệ thuật & thực hành cuộc sống dưới tán cây sân trước',
      },
      {
        id: 'act-gate-forward-lobby',
        label: 'Đi thẳng · Vào Sảnh',
        direction: 'forward',
        x: 70,
        y: 50,
        targetNode: 'sanh-chinh',
        hint: 'Bước dưới mái vòm kính xanh ngọc vào Sảnh chính',
      },
      {
        id: 'act-gate-right-play',
        label: 'Rẽ phải · Sân chơi',
        direction: 'right',
        x: 86,
        y: 74,
        targetNode: 'san-choi',
        hint: 'Sân chơi rộn ràng tiếng cười với nhà gỗ, cầu trượt & hố cát trắng',
      },
    ],
  },
  'trung-bay': {
    id: 'trung-bay',
    stepNumber: '02',
    floorLabel: 'Ngoài sân · Tầng trệt',
    name: 'Khu Lưu Bút & Kỷ Niệm',
    shortLabel: 'Lưu Bút & Kỷ Niệm',
    subtitle: 'Dưới vòm hoa vàng bên cổng trắng · Tranh của con & Bàn Sổ lưu bút',
    narration:
      'Góc sân dịu mát bên cổng trắng kết vòng hoa và vòm hoa vàng là Khu Lưu Bút & Kỷ Niệm: nơi trưng bày bức tranh "Trái Đất này là của chúng mình", hàng tranh treo dây cùng chiếc bàn khăn caro xanh để ba mẹ và bé ngồi lại ghi dòng lưu bút kỷ niệm.',
    image: SCENE_MEDIA.memoryGallery,
    imageAlt: 'Tranh màu nước Steiner Khu Lưu Bút và Kỷ Niệm với giá vẽ tranh Trái Đất, bàn khăn caro xanh và ba mẹ cùng bé viết sổ lưu bút bên cổng vòng hoa',
    primaryInspectZone: 'trung-bay',
    primaryInspectLabel: 'Xem Sản phẩm của con & Viết Sổ lưu bút',
    actions: [
      {
        id: 'act-memory-art',
        label: 'Tranh trưng bày của con',
        direction: 'inspect',
        x: 28,
        y: 68,
        openZoneModal: 'trung-bay',
        hint: 'Ngắm các tác phẩm màu nước, sáp ong & thủ công thiên nhiên của bé',
      },
      {
        id: 'act-memory-book',
        label: 'Mở Sổ lưu bút & Kỷ niệm',
        direction: 'inspect',
        x: 78,
        y: 80,
        openZoneModal: 'trung-bay',
        hint: 'Đọc và viết lời chúc trực tuyến gửi đến các cô và các bé AIP',
      },
      {
        id: 'act-memory-outdoor',
        label: 'Sang Lớp Học Ngoài Trời',
        direction: 'right',
        x: 84,
        y: 44,
        targetNode: 'lop-ngoai-troi',
      },
      {
        id: 'act-memory-back',
        label: 'Quay lại Cổng số 33',
        direction: 'back',
        x: 50,
        y: 86,
        targetNode: 'cong-truong',
      },
    ],
  },
  'lop-ngoai-troi': {
    id: 'lop-ngoai-troi',
    stepNumber: '03',
    floorLabel: 'Ngoài sân · Thứ 4 & Thứ 6',
    name: 'Lớp Học Ngoài Trời (Thứ 4 & Thứ 6)',
    shortLabel: 'Lớp Ngoài Trời',
    subtitle: 'Dưới tán cây xanh sân trước · Nghệ thuật sáng tạo & Thực hành cuộc sống',
    narration:
      'Mỗi sáng Thứ 4 và Thứ 6 hàng tuần, khoảng sân rợp bóng cây bên giàn hoa lan tím lại hóa thành Lớp Học Ngoài Trời đầy ắp cảm hứng. Các bé quây quần bên bàn vẽ, lắng nghe cô kể chuyện và thực hành những kỹ năng sống gần gũi cùng thiên nhiên.',
    image: SCENE_MEDIA.classOutdoor,
    imageAlt: 'Tranh màu nước Steiner Lớp Học Ngoài Trời dưới tán cây xanh với cô giáo và các bé ngồi quanh bàn vẽ màu nước',
    primaryInspectZone: 'lop-ngoai-troi',
    primaryInspectLabel: 'Xem Chuyên môn Nghệ thuật & Thực hành Thứ 4, Thứ 6',
    actions: [
      {
        id: 'act-outdoor-inspect',
        label: 'Chương trình Thứ 4 & Thứ 6',
        direction: 'inspect',
        x: 78,
        y: 56,
        openZoneModal: 'lop-ngoai-troi',
        hint: 'Học nghệ thuật vẽ tranh, kể chuyện & thực hành cuộc sống ngoài trời',
      },
      {
        id: 'act-outdoor-memory',
        label: 'Qua Khu Lưu bút & Kỷ niệm',
        direction: 'left',
        x: 16,
        y: 52,
        targetNode: 'trung-bay',
      },
      {
        id: 'act-outdoor-play',
        label: 'Sang Sân chơi thiên nhiên',
        direction: 'right',
        x: 84,
        y: 58,
        targetNode: 'san-choi',
      },
      {
        id: 'act-outdoor-back',
        label: 'Quay lại Cổng số 33',
        direction: 'back',
        x: 50,
        y: 88,
        targetNode: 'cong-truong',
      },
    ],
  },
  'san-choi': {
    id: 'san-choi',
    stepNumber: '04',
    floorLabel: 'Ngoài sân · Tầng trệt',
    name: 'Sân Chơi Thiên Nhiên',
    shortLabel: 'Sân Chơi',
    subtitle: 'Rộn ràng tiếng cười · Nhà gỗ cầu trượt, Hố cát trắng, Bếp gỗ & Luống rau bé trồng',
    narration:
      'Rẽ phải theo lối đá uốn cong là Sân chơi ngập tràn sức sống: nhóm bé đang tưới luống rau xanh cùng cô bên trái, nhóm khác hào hứng leo nhà gỗ – trượt cầu trượt ở giữa, còn bên phải các bạn nhỏ đang xây lâu đài ở hố cát trắng và nấu ăn bên kệ bếp gỗ.',
    image: SCENE_MEDIA.playground,
    imageAlt: 'Tranh màu nước Steiner sân chơi Vườn Trẻ AIP với các bé tưới luống rau xanh, nhà gỗ 2 tầng, cầu trượt, hố cát trắng và bếp gỗ',
    primaryInspectZone: 'san-choi',
    primaryInspectLabel: 'Khám phá chi tiết từng góc đồ chơi',
    actions: [
      {
        id: 'act-play-garden',
        label: 'Bé tưới luống rau xanh',
        direction: 'inspect',
        x: 24,
        y: 66,
        openZoneModal: 'san-choi',
        hint: 'Các bạn nhỏ cùng cô chăm sóc chậu rau và thảo mộc mỗi sáng',
      },
      {
        id: 'act-play-house',
        label: 'Nhà gỗ · Leo núi & Cầu trượt',
        direction: 'inspect',
        x: 58,
        y: 34,
        openZoneModal: 'san-choi',
        hint: 'Nhà gỗ 2 tầng có bảng đen, đường leo núi & cầu trượt gỗ mộc',
      },
      {
        id: 'act-play-sand',
        label: 'Hố cát trắng & Bếp gỗ',
        direction: 'inspect',
        x: 76,
        y: 74,
        openZoneModal: 'san-choi',
        hint: 'Sân cát trắng bán nguyệt & kệ bếp đồ hàng bằng gỗ tự nhiên',
      },
      {
        id: 'act-play-back',
        label: 'Quay lại Cổng số 33',
        direction: 'back',
        x: 15,
        y: 88,
        targetNode: 'cong-truong',
      },
      {
        id: 'act-play-lobby',
        label: 'Bước vào Sảnh chính',
        direction: 'forward',
        x: 86,
        y: 32,
        targetNode: 'sanh-chinh',
      },
    ],
  },
  'sanh-chinh': {
    id: 'sanh-chinh',
    stepNumber: '05',
    floorLabel: 'Tầng trệt',
    name: 'Sảnh Chính Dưới Mái Vòm Kính',
    shortLabel: 'Sảnh Chính',
    subtitle: 'Mái vòm kính xanh dịu · Ngã tư đi Văn phòng, Bếp ăn, Lớp Vững & Cầu thang lên Tầng 2',
    narration:
      'Dưới mái vòm kính xanh dịu ánh nắng mai là Sảnh chính ấm áp của Vườn Trẻ AIP. Từ đây bạn có thể rẽ trái vào Văn phòng gặp cô và bé giới thiệu sổ tay trường, ghé Bếp ăn bán trú sạch sẽ, đi thẳng qua cửa mái nhà vàng vào Lớp Vững, hoặc bước lên cầu thang sang Tầng 2.',
    image: SCENE_MEDIA.lobby,
    imageAlt: 'Tranh màu nước Steiner Sảnh chính mái vòm kính Vườn Trẻ AIP kết nối Văn phòng, Lớp Vững và cầu thang lên Tầng 2',
    actions: [
      {
        id: 'act-lobby-office',
        label: 'Rẽ trái · Văn phòng',
        direction: 'left',
        x: 18,
        y: 52,
        targetNode: 'van-phong',
        hint: 'Tư vấn chọn lớp, học phí & đặt lịch tham quan cùng cô',
      },
      {
        id: 'act-lobby-kitchen',
        label: 'Ghé Bếp ăn bán trú',
        direction: 'forward',
        x: 34,
        y: 38,
        targetNode: 'bep-an',
        hint: 'Không gian bếp sạch, vui, an tâm & thực đơn 4 bữa/ngày',
      },
      {
        id: 'act-lobby-vung',
        label: 'Đi thẳng · Lớp Vững',
        direction: 'forward',
        x: 52,
        y: 54,
        targetNode: 'lop-vung',
        hint: 'Ghé giờ xem kịch chiếu bóng ấm áp cùng cô và các bé Lớp Vững',
      },
      {
        id: 'act-lobby-stairs',
        label: 'Lên cầu thang · Tầng 2',
        direction: 'up',
        x: 82,
        y: 58,
        targetNode: 'lop-nang',
        hint: 'Lên Tầng 2 thăm Lớp Năng & Lớp Thành',
      },
      {
        id: 'act-lobby-back',
        label: 'Bước ra Cổng số 33',
        direction: 'back',
        x: 50,
        y: 88,
        targetNode: 'cong-truong',
      },
    ],
  },
  'van-phong': {
    id: 'van-phong',
    stepNumber: '06',
    floorLabel: 'Tầng trệt',
    name: 'Văn Phòng Tuyển Sinh',
    shortLabel: 'Văn Phòng',
    subtitle: 'Cô giáo & bé trao tay sổ tay Vườn Trẻ AIP dưới Logo gỗ 3D A-I-P',
    narration:
      'Mở cửa bước vào Văn phòng đón tiếp phụ huynh với bộ bàn ghế gỗ ấm cúng và Logo 3D A-I-P nổi bật trên tường kem. Cô giáo và em bé đang trao tận tay cuốn giới thiệu trường — mời ba mẹ mở bảng dự tính học phí và đặt lịch hẹn tham quan.',
    image: SCENE_MEDIA.office,
    imageAlt: 'Tranh màu nước Steiner bên trong Văn phòng Vườn Trẻ AIP với Logo 3D AIP, cô giáo và em bé mặc đồng phục trao sổ tay giới thiệu trường',
    primaryInspectZone: 'van-phong',
    primaryInspectLabel: 'Mở Tư vấn lớp, Học phí & Đặt lịch tham quan',
    actions: [
      {
        id: 'act-office-inspect',
        label: 'Xem Biểu phí & Đặt lịch hẹn',
        direction: 'inspect',
        x: 52,
        y: 64,
        openZoneModal: 'van-phong',
        hint: 'Công cụ gợi ý lớp Vững – Năng – Thành, dự tính học phí & đặt hẹn trực tuyến',
      },
      {
        id: 'act-office-back',
        label: 'Trở ra Sảnh chính',
        direction: 'back',
        x: 18,
        y: 86,
        targetNode: 'sanh-chinh',
      },
      {
        id: 'act-office-kitchen',
        label: 'Sang Bếp ăn bán trú',
        direction: 'right',
        x: 84,
        y: 86,
        targetNode: 'bep-an',
      },
    ],
  },
  'bep-an': {
    id: 'bep-an',
    stepNumber: '07',
    floorLabel: 'Tầng trệt',
    name: 'Bếp Ăn Bán Trú',
    shortLabel: 'Bếp Bán Trú',
    subtitle: 'Sạch sẽ, vui vẻ, an tâm · Cô bê khay sữa hạt tươi & Thực đơn 4 bữa/ngày',
    narration:
      'Bước vào gian bếp gạch trắng sáng choang với nụ cười rạng rỡ của cô cấp dưỡng bên bồn rửa inox, cùng cô giáo và bé nhỏ đang vui vẻ chuẩn bị những ly sữa hạt thơm béo cho bữa phụ. Nhấn vào xem thực đơn 4 bữa tươi ngon mỗi ngày.',
    image: SCENE_MEDIA.kitchen,
    imageAlt: 'Tranh màu nước Steiner gian bếp ăn bán trú sạch sáng của Vườn Trẻ AIP với cô cấp dưỡng, cô giáo bê khay sữa hạt và em bé mặc đồng phục',
    primaryInspectZone: 'bep-an',
    primaryInspectLabel: 'Xem Thực đơn 4 bữa/ngày & Tiêu chuẩn an tâm',
    actions: [
      {
        id: 'act-kitchen-menu',
        label: 'Xem Thực đơn tuần (4 bữa)',
        direction: 'inspect',
        x: 62,
        y: 66,
        openZoneModal: 'bep-an',
        hint: 'Thứ 2 – Thứ 6 · Bữa sáng, phụ sáng sữa hạt, trưa và xế',
      },
      {
        id: 'act-kitchen-clean',
        label: 'Khu sơ chế & Bếp sạch',
        direction: 'inspect',
        x: 26,
        y: 48,
        openZoneModal: 'bep-an',
        hint: 'Bếp một chiều sáng sạch, lưu mẫu 24 giờ & 10 lời khuyên dinh dưỡng',
      },
      {
        id: 'act-kitchen-back',
        label: 'Trở ra Sảnh chính',
        direction: 'back',
        x: 16,
        y: 88,
        targetNode: 'sanh-chinh',
      },
      {
        id: 'act-kitchen-vung',
        label: 'Qua Lớp Vững (Tầng trệt)',
        direction: 'right',
        x: 84,
        y: 88,
        targetNode: 'lop-vung',
      },
    ],
  },
  'lop-vung': {
    id: 'lop-vung',
    stepNumber: '08',
    floorLabel: 'Tầng trệt',
    name: 'Lớp Vững (Tầng Trệt)',
    shortLabel: 'Lớp Vững',
    subtitle: 'Nhà trẻ 13 – 36 tháng · Giờ xem kịch chiếu bóng ấm áp cùng cô & Nhà vòm rèm voan',
    narration:
      'Bước qua khung cửa kính vào Lớp Vững, bạn bắt gặp khoảnh khắc dịu êm nhất trong ngày: các bé nhỏ (trong đồng phục xanh lá dịu xen kẽ đồ cotton thoáng mát) đang chăm chú ngồi trên thảm len xem cô kể chuyện kịch chiếu bóng tỏa ánh đèn ấm bên cạnh nhà vòm gỗ phủ rèm voan.',
    image: SCENE_MEDIA.classVung,
    imageAlt: 'Tranh màu nước Steiner Lớp Vững tầng trệt với cô giáo kể chuyện kịch chiếu bóng tỏa sáng ấm áp và các bé nhỏ ngồi chăm chú trên thảm',
    primaryInspectZone: 'lop-vung',
    primaryInspectLabel: 'Xem Chuyên môn & Lịch ngày Lớp Vững',
    actions: [
      {
        id: 'act-vung-shadow',
        label: 'Giờ kịch chiếu bóng cùng cô',
        direction: 'inspect',
        x: 50,
        y: 54,
        openZoneModal: 'lop-vung',
        hint: 'Kể chuyện kịch chiếu bóng Steiner nuôi dưỡng trí tưởng tượng dịu dàng',
      },
      {
        id: 'act-vung-canopy',
        label: 'Nhà vòm gỗ rèm voan',
        direction: 'inspect',
        x: 82,
        y: 44,
        openZoneModal: 'lop-vung',
        hint: 'Góc yên tĩnh đọc sách & nghỉ ngơi ấm áp của các bé nhà trẻ',
      },
      {
        id: 'act-vung-back',
        label: 'Trở ra Sảnh chính',
        direction: 'back',
        x: 16,
        y: 88,
        targetNode: 'sanh-chinh',
      },
      {
        id: 'act-vung-up',
        label: 'Lên Tầng 2 · Lớp Năng',
        direction: 'up',
        x: 84,
        y: 88,
        targetNode: 'lop-nang',
      },
    ],
  },
  'lop-nang': {
    id: 'lop-nang',
    stepNumber: '09',
    floorLabel: 'Tầng 2',
    name: 'Lớp Năng (Tầng 2)',
    shortLabel: 'Lớp Năng',
    subtitle: 'Mẫu giáo 3 – 5 tuổi · Lớp học rộng thoáng, các bé học cùng học cụ Montessori, Piano & Nhà vòm đọc sách',
    narration:
      'Bước lên Tầng 2 rộng thoáng ngập nắng là Lớp Năng tràn đầy sức sống: các bạn nhỏ tập trung làm việc cùng Tháp hồng, Cầu thang nâu, khay rót nước và hạt toán Montessori cùng cô giáo bên cạnh đàn Piano mộc, nhà vòm đọc sách và cánh cửa gỗ khắc hình tán cây.',
    image: SCENE_MEDIA.classNang,
    imageAlt: 'Tranh màu nước Steiner Lớp Năng tầng 2 rộng thoáng với cô và các bé đang học cùng học cụ Montessori Tháp hồng, Cầu thang nâu, đàn piano và cửa gỗ tán cây',
    primaryInspectZone: 'lop-nang',
    primaryInspectLabel: 'Xem Chuyên môn & Lịch ngày Lớp Năng',
    actions: [
      {
        id: 'act-nang-piano',
        label: 'Góc Piano & Ca hát',
        direction: 'inspect',
        x: 20,
        y: 62,
        openZoneModal: 'lop-nang',
        hint: 'Âm nhạc mộc bên đàn Piano cùng cô mỗi buổi sinh hoạt vòng tròn',
      },
      {
        id: 'act-nang-montessori',
        label: 'Học cụ Montessori & Màu nước',
        direction: 'inspect',
        x: 56,
        y: 66,
        openZoneModal: 'lop-nang',
        hint: '5 góc Montessori trọn vẹn kết hợp vẽ màu nước Steiner',
      },
      {
        id: 'act-nang-next-thanh',
        label: 'Đi tiếp → Lớp Thành',
        direction: 'right',
        x: 86,
        y: 44,
        targetNode: 'lop-thanh',
        hint: 'Qua cánh cửa gỗ tán cây sang không gian Lớp Thành',
      },
      {
        id: 'act-nang-down',
        label: 'Xuống Sảnh chính',
        direction: 'back',
        x: 16,
        y: 88,
        targetNode: 'sanh-chinh',
      },
    ],
  },
  'lop-thanh': {
    id: 'lop-thanh',
    stepNumber: '10',
    floorLabel: 'Tầng 2',
    name: 'Lớp Thành (Tầng 2)',
    shortLabel: 'Lớp Thành',
    subtitle: 'Lớp lớn 5 – 6 tuổi · Các bé quây quần nghe cô kể chuyện bên dãy tủ xanh rêu',
    narration:
      'Liên thông ngay bên cạnh trên Tầng 2 là Lớp Thành của các anh chị lớn 5–6 tuổi: cả lớp đang ngồi vòng cung chăm chú lắng nghe cô kể chuyện qua hộp tranh gỗ Kamishibai, bao quanh bởi dãy tủ cá nhân màu xanh rêu, bảng xanh và kệ học cụ Montessori chuẩn bị tâm thế tự tin vào lớp 1.',
    image: SCENE_MEDIA.classThanh,
    imageAlt: 'Tranh màu nước Steiner Lớp Thành tầng 2 với cô giáo kể chuyện tranh Kamishibai cùng các bé ngồi vòng cung bên dãy tủ xanh rêu',
    primaryInspectZone: 'lop-thanh',
    primaryInspectLabel: 'Xem Chuyên môn & Lịch ngày Lớp Thành',
    actions: [
      {
        id: 'act-thanh-story',
        label: 'Giờ học & Kể chuyện cùng cô',
        direction: 'inspect',
        x: 54,
        y: 52,
        openZoneModal: 'lop-thanh',
        hint: 'Khơi gợi tư duy ngôn ngữ, dự án khám phá & bản lĩnh trước lớp 1',
      },
      {
        id: 'act-thanh-lockers',
        label: 'Dãy tủ cá nhân xanh rêu',
        direction: 'inspect',
        x: 78,
        y: 34,
        openZoneModal: 'lop-thanh',
        hint: 'Mỗi anh chị lớn tự quản lý đồ dùng & sổ nhật ký của riêng mình',
      },
      {
        id: 'act-thanh-back-nang',
        label: 'Quay lại Lớp Năng',
        direction: 'left',
        x: 16,
        y: 54,
        targetNode: 'lop-nang',
      },
      {
        id: 'act-thanh-down',
        label: 'Xuống Sảnh chính',
        direction: 'back',
        x: 16,
        y: 88,
        targetNode: 'sanh-chinh',
      },
    ],
  },
};

export const WALKTHROUGH_ORDER: WalkthroughNodeId[] = [
  'cong-truong',
  'trung-bay',
  'lop-ngoai-troi',
  'san-choi',
  'sanh-chinh',
  'van-phong',
  'bep-an',
  'lop-vung',
  'lop-nang',
  'lop-thanh',
];

export const CAMPUS_ZONES: CampusZone[] = [
  {
    id: 'cong-truong',
    order: '01',
    name: 'Cổng Trường & Bảng Tin',
    shortLabel: 'Cổng Trường',
    subtitle: 'Cổng số 33 · Cô & bé mời khách đọc Bảng tin (Nguồn Facebook)',
    roleLine: 'Tin tức & nhật ký hoạt động mới nhất dẫn nguồn từ facebook.com/vuontreaip',
    floorLabel: 'Ngoài sân · Tầng trệt',
    image: SCENE_MEDIA.gateWelcome,
    modalImage: SCENE_MEDIA.gateNoticeboard,
    imageAlt: 'Tranh màu nước Steiner cô giáo và em bé mời khách đọc bảng tin cổng trường Vườn Trẻ AIP',
    atmosphereNote: {
      morning: 'Nắng sớm dịu nhẹ rọi xuống bức tường vàng kem, cô và bé tươi cười mời bạn dừng chân đọc bảng tin đầu ngày.',
      sunset: 'Nắng chiều ấm áp trải nhẹ trên chiếc bảng gỗ Lễ hội Mùa Đông lưu giữ bao tin vui trong ngày.',
    },
    intro:
      'Vừa bước qua cổng số 33 phủ giàn cây xanh, cô giáo và em bé trong bộ đồng phục xanh lá dịu đón bạn ngay bên bức tường vàng kem. Bảng thông tin gỗ đặt cạnh ô cửa tròn và ô vòm cao là nơi cập nhật lễ hội mùa, lịch tuyển sinh và nhật ký từ Fanpage Facebook của trường.',
    hotspots: [
      {
        id: 'gate-board',
        label: 'Bảng tin Lễ hội & Hoạt động',
        x: 52,
        y: 56,
        story: 'Bảng thông tin vẽ phấn thủ công theo mùa (Lễ hội Mùa Đông, Lễ hội Văn hóa Việt...) cùng thông báo tuyển sinh từ Fanpage Vườn Trẻ AIP.',
        detail: 'Nhấn đọc từng bài viết chi tiết ở cột Bảng tin bên trái.',
      },
      {
        id: 'gate-welcome-pair',
        label: 'Cô & bé mời vào vườn',
        x: 32,
        y: 68,
        story: 'Hình ảnh thân quen mỗi sáng tại Vườn Trẻ AIP: cô trong áo xanh bạc hà cổ đắp chéo cùng bé trong đồng phục xanh lá dịu – quần kem niềm nở đón khách.',
      },
      {
        id: 'gate-round-window',
        label: 'Mái vòm kính & Giàn lan tím',
        x: 72,
        y: 34,
        story: 'Mái vòm kính xanh dịu che lối lên sảnh chính cùng hàng lan tím nở nhẹ dọc tường cổng tạo nên dấu ấn bình yên ngay bước chân đầu tiên.',
      },
    ],
  },
  {
    id: 'lop-vung',
    order: '02',
    name: 'Lớp Vững',
    shortLabel: 'Lớp Vững',
    subtitle: 'Tầng trệt · Nhà trẻ (13 – 36 tháng) · Kịch chiếu bóng cùng cô & Nhà vòm rèm voan',
    roleLine: 'Giờ xem kịch chiếu bóng Steiner ấm áp, kệ gỗ thấp & nhà vòm rèm voan',
    floorLabel: 'Tầng trệt',
    image: SCENE_MEDIA.classVung,
    imageAlt: 'Tranh màu nước Steiner Lớp Vững tầng trệt với cô giáo kể chuyện kịch chiếu bóng và các bé ngồi chăm chú trên thảm',
    atmosphereNote: {
      morning: 'Ánh sáng sớm rọi qua rèm xanh dịu, các bé chập chững chọn học cụ gỗ và quây quần nghe cô kể chuyện.',
      sunset: 'Ánh đèn vàng từ hộp kịch chiếu bóng tỏa ấm căn phòng trước giờ ba mẹ ghé đón con.',
    },
    intro:
      'Tọa lạc ngay tầng trệt sau khung cửa kính ấm áp, Lớp Vững đón các bé từ độ tuổi bắt đầu đi vững (~13 tháng) đến 3 tuổi. Các con được lớn lên trong nhịp điệu dịu êm với kệ Montessori thấp, nhà vòm gỗ rèm voan và những giờ xem kịch chiếu bóng đầy mê say cùng cô.',
    hotspots: [
      {
        id: 'vung-shadow-theater',
        label: 'Giờ xem kịch chiếu bóng cùng cô',
        x: 49,
        y: 58,
        story: 'Những câu chuyện cổ tích và muông thú hiện lên qua ánh đèn vàng dịu của hộp kịch chiếu bóng, giúp các bé nhỏ say mê lắng nghe mà không cần màn hình điện tử.',
      },
      {
        id: 'vung-shelf',
        label: 'Kệ gỗ Montessori thấp vừa tầm tay',
        x: 18,
        y: 66,
        story: 'Giáo cụ gỗ bo tròn đặt ngay tầm với để bé tự do lựa chọn, luyện cầm nắm, xâu hạt và cất khay gọn gàng.',
      },
      {
        id: 'vung-canopy',
        label: 'Nhà vòm gỗ phủ rèm voan',
        x: 80,
        y: 52,
        story: 'Góc ôm ấp dịu dàng đặc trưng của Lớp Vững với vòm gỗ uốn cong, gối mềm và rèm voan tạo cảm giác an toàn như ở nhà.',
      },
    ],
  },
  {
    id: 'lop-nang',
    order: '03',
    name: 'Lớp Năng',
    shortLabel: 'Lớp Năng',
    subtitle: 'Tầng 2 · Mẫu giáo (3 – 5 tuổi) · Không gian rộng mở, học cụ Montessori, Piano & Cửa tán cây',
    roleLine: 'Các bé tập trung làm việc với Tháp hồng, Cầu thang nâu, khay Montessori & đàn Piano mộc',
    floorLabel: 'Tầng 2',
    image: SCENE_MEDIA.classNang,
    imageAlt: 'Tranh màu nước Steiner Lớp Năng tầng 2 rộng thoáng với cô và các bé đang ngồi học cùng học cụ Montessori, đàn piano và nhà vòm đọc sách',
    atmosphereNote: {
      morning: 'Nắng sớm ùa qua khung cửa lớn trên tầng 2, các bé Lớp Năng say mê trải thảm làm việc cùng học cụ gỗ Montessori.',
      sunset: 'Nắng chiều nhuộm nhẹ cánh cửa gỗ khắc tán cây và góc đọc sách ấm cúng dưới nhà vòm.',
    },
    intro:
      'Lên cầu thang tay vịn gỗ tới Tầng 2 tràn ngập ánh sáng là Lớp Năng rộng thoáng của các bạn nhỏ 3–5 tuổi. Các con tự do trải thảm làm việc với Tháp hồng, Cầu thang nâu, khay rót nước – xâu hạt Montessori cùng cô, đọc sách dưới nhà vòm gỗ và ca hát bên đàn Piano.',
    hotspots: [
      {
        id: 'nang-piano',
        label: 'Góc đàn Piano mộc & Nhà vòm đọc sách',
        x: 12,
        y: 66,
        story: 'Âm thanh mộc của đàn Piano đồng hành trong giờ sinh hoạt vòng tròn, ngay bên cạnh là nhà vòm gối mềm để bé thư giãn đọc sách tranh.',
      },
      {
        id: 'nang-montessori',
        label: 'Bé học Tháp hồng & Cầu thang nâu Montessori',
        x: 54,
        y: 74,
        story: 'Các bạn nhỏ tự trải thảm làm việc tập trung với giáo cụ Giác quan Montessori (Tháp hồng, Cầu thang nâu, trụ có núm) theo đúng nhịp độ riêng.',
      },
      {
        id: 'nang-art-door',
        label: 'Cô hướng dẫn Thực hành & Toán Montessori',
        x: 84,
        y: 78,
        story: 'Cô đồng hành dịu dàng bên bàn rót nước và hạt toán Montessori ngay cạnh dãy tủ xanh rêu và cánh cửa gỗ khắc hình tán cây độc đáo.',
      },
    ],
  },
  {
    id: 'lop-thanh',
    order: '04',
    name: 'Lớp Thành',
    shortLabel: 'Lớp Thành',
    subtitle: 'Tầng 2 (Liên thông) · Lớp lớn (5 – 6 tuổi) · Giờ kể chuyện Kamishibai, Bảng từ xanh & Dãy tủ xanh rêu',
    roleLine: 'Các bé quây quần nghe cô kể chuyện, tự lập quản lý tủ xanh rêu & học tiền tiểu học trực quan',
    floorLabel: 'Tầng 2',
    image: SCENE_MEDIA.classThanh,
    imageAlt: 'Tranh màu nước Steiner Lớp Thành tầng 2 với cô giáo kể chuyện tranh cùng các bé ngồi vòng cung trước dãy tủ xanh rêu, bảng từ xanh và kệ địa cầu',
    atmosphereNote: {
      morning: 'Các anh chị lớn quây quần bên cô mở đầu buổi sáng bằng câu chuyện tranh Kamishibai đầy hấp dẫn.',
      sunset: 'Từng ngăn tủ cá nhân xanh rêu được các bạn gấp xếp ngăn nắp trước khi chào cô ra về.',
    },
    intro:
      'Nằm trong không gian riêng biệt trên Tầng 2 với dãy tủ cá nhân xanh rêu trải dài, bảng từ xanh di động và kệ toán – địa cầu trực quan, Lớp Thành là chặng trưởng thành trọn vẹn trước bậc tiểu học giúp các bé 5–6 tuổi tự tin, chủ động và giàu tư duy.',
    hotspots: [
      {
        id: 'thanh-story-circle',
        label: 'Cô & các bé trong giờ kể chuyện Kamishibai',
        x: 54,
        y: 58,
        story: 'Cả lớp ngồi vòng cung lắng nghe cô kể chuyện bằng hộp tranh gỗ, tập đặt câu hỏi, diễn đạt suy nghĩ mạch lạc và lắng nghe bạn bè.',
      },
      {
        id: 'thanh-lockers',
        label: 'Dãy tủ cá nhân xanh rêu & Cửa sổ nắng',
        x: 74,
        y: 48,
        story: 'Mỗi anh chị lớn tự giữ gìn ngăn tủ riêng ngay ngắn, rèn tính kỷ luật nhẹ nhàng và trách nhiệm cá nhân trước khi vào lớp 1.',
      },
      {
        id: 'thanh-montessori-shelves',
        label: 'Bảng từ xanh & Kệ bàn tính, địa cầu',
        x: 15,
        y: 50,
        story: 'Bảng trình bày, kệ sách truyện, bàn tính gỗ và địa cầu Montessori hỗ trợ trẻ làm quen kiến thức tiền tiểu học một cách tự nhiên, không áp lực.',
      },
    ],
  },
  {
    id: 'lop-ngoai-troi',
    order: '05',
    name: 'Lớp Học Ngoài Trời',
    shortLabel: 'Lớp Ngoài Trời',
    subtitle: 'Định kỳ mỗi Thứ 4 & Thứ 6 hàng tuần · Nghệ thuật & Thực hành cuộc sống',
    roleLine: 'Học vẽ màu nước, kể chuyện nghệ thuật & thực hành cuộc sống dưới tán cây xanh',
    floorLabel: 'Ngoài sân · T4 & T6',
    image: SCENE_MEDIA.classOutdoor,
    imageAlt: 'Tranh màu nước Steiner Lớp Học Ngoài Trời dưới tán cây xanh sân trước Vườn Trẻ AIP với cô giáo và các bé học vẽ',
    atmosphereNote: {
      morning: 'Sáng Thứ 4 và Thứ 6, nắng lọc qua tán lá xanh rọi xuống những chiếc bàn nhỏ đầy màu nước, giấy vẽ và tiếng cười dịu êm.',
      sunset: 'Khoảng sân rợp bóng cây lưu lại những nét vẽ trong trẻo và niềm vui tự tay hoàn thành việc nhỏ của con.',
    },
    intro:
      'Một nét đặc trưng đầy yêu thương của Vườn Trẻ AIP là Lớp Học Ngoài Trời được tổ chức đều đặn vào mỗi Thứ 4 và Thứ 6 hàng tuần. Giữa khoảng sân rợp bóng cây xanh và vòm hoa rủ, các con tự do vẽ màu nước, nghe kể chuyện sáng tạo và thực hành những kỹ năng sống gần gũi cùng cô.',
    hotspots: [
      {
        id: 'outdoor-teacher',
        label: 'Cô hướng dẫn vẽ & nghệ thuật',
        x: 82,
        y: 56,
        story: 'Cô ngồi ngay bên các bé dưới tán cây xanh, khơi gợi khả năng quan sát ánh sáng, thiên nhiên và đồng hành dịu dàng trong từng nét cọ.',
      },
      {
        id: 'outdoor-tables',
        label: 'Bàn học vẽ & Thực hành cuộc sống',
        x: 74,
        y: 74,
        story: 'Các bạn nhỏ cùng chia sẻ bảng màu nước, pha nước, bày bàn và thu dọn sau buổi học — rèn đôi tay khéo léo và tinh thần sẻ chia.',
      },
      {
        id: 'outdoor-plaque',
        label: 'Cổng sắt trắng & Vòm hoa rủ xanh mát',
        x: 50,
        y: 36,
        story: 'Trụ cổng xanh rêu phủ dương xỉ và giàn hoa rủ biến khoảng sân trước thành xưởng nghệ thuật mở ngập tràn không khí tự nhiên.',
      },
    ],
  },
  {
    id: 'bep-an',
    order: '06',
    name: 'Bếp Ăn Bán Trú',
    shortLabel: 'Bếp Bán Trú',
    subtitle: 'Tầng trệt · Không gian sạch, vui, an tâm & Thực đơn 4 bữa tươi mỗi ngày',
    roleLine: 'Thực đơn Thứ 2 – Thứ 6 đa dạng, sữa hạt nấu mới & tiêu chuẩn bếp sạch một chiều',
    floorLabel: 'Tầng trệt',
    image: SCENE_MEDIA.kitchen,
    imageAlt: 'Tranh màu nước Steiner gian bếp ăn bán trú sạch sáng của Vườn Trẻ AIP với cô cấp dưỡng, cô giáo bê khay sữa hạt và em bé mặc đồng phục',
    atmosphereNote: {
      morning: 'Gian bếp sáng sạch từ sớm với nụ cười thân thiện của cô cấp dưỡng và hương sữa hạt nấu mới thơm lừng.',
      sunset: 'Mọi khay bát inox đã được rửa sạch và sắp xếp khô ráo, sẵn sàng cho thực đơn sáng mai.',
    },
    intro:
      'Gian bếp bán trú ngay tầng trệt của Vườn Trẻ AIP luôn sáng sạch, ấm áp tiếng cười. Từ khu sơ chế – rửa sạch riêng biệt, giỏ rau củ tươi mỗi sáng đến những ly sữa hạt tự nấu thơm lành, tất cả đều hướng đến sự đa dạng và an tâm tuyệt đối cho 4 bữa ăn của bé (80.000đ/ngày).',
    hotspots: [
      {
        id: 'kitchen-prep',
        label: 'Cô cấp dưỡng & Khu sơ chế sạch',
        x: 33,
        y: 48,
        story: 'Cô cấp dưỡng trực tiếp làm sạch nguyên liệu và dụng cụ tại khu sơ chế riêng biệt, đảm bảo chuẩn bếp một chiều sáng sạch.',
      },
      {
        id: 'kitchen-milk-tray',
        label: 'Cô & bé bên khay sữa hạt tươi',
        x: 64,
        y: 78,
        story: 'Sữa hạt, sinh tố và 4 bữa ăn mỗi ngày đều nấu mới hoàn toàn trong ngày, ít ngọt, giữ trọn vị thanh lành tự nhiên.',
      },
      {
        id: 'kitchen-posters',
        label: 'Giỏ rau củ tươi & Kệ bếp ngăn nắp',
        x: 20,
        y: 58,
        story: 'Nguyên liệu tươi nhập mới mỗi sáng, lưu mẫu 24 giờ và cân bằng đầy đủ nhóm chất theo độ tuổi mầm non.',
      },
    ],
  },
  {
    id: 'van-phong',
    order: '07',
    name: 'Văn Phòng Tuyển Sinh',
    shortLabel: 'Văn Phòng',
    subtitle: 'Bên trái sảnh chính · Logo 3D A-I-P, Bàn tiếp đón & Tư vấn học phí',
    roleLine: 'Tư vấn lộ trình Lớp Vững – Năng – Thành, dự tính học phí & đặt lịch thăm trường',
    floorLabel: 'Tầng trệt',
    image: SCENE_MEDIA.office,
    imageAlt: 'Tranh màu nước Steiner Văn phòng tuyển sinh Vườn Trẻ AIP với Logo 3D AIP, cô giáo và bé trao sổ tay giới thiệu trường',
    atmosphereNote: {
      morning: 'Ánh nắng ấm rọi qua khung cửa sổ vào phòng tiếp đón, cô và bé niềm nở trao ba mẹ cuốn giới thiệu Vườn Trẻ AIP.',
      sunset: 'Bộ bàn ghế gỗ ấm cúng bên sảnh chính luôn sẵn sàng đón ba mẹ ghé trò chuyện lúc đón con.',
    },
    intro:
      'Nằm ngay bên trái sảnh chính với không gian ấm cúng, bộ ghế gỗ tiếp khách và Logo gỗ 3D A-I-P nổi bật trên tường kem, Văn phòng là nơi ba mẹ được tư vấn minh bạch về lộ trình Lớp Vững – Năng – Thành, Lớp học ngoài trời Thứ 4 & Thứ 6, biểu phí bán trú và tuần trải nghiệm làm quen.',
    hotspots: [
      {
        id: 'office-logo',
        label: 'Logo gỗ 3D Vườn Trẻ AIP',
        x: 82,
        y: 30,
        story: 'Biểu tượng mái nhà vàng ấm áp ôm lấy em bé ở trung tâm — thể hiện triết lý "Giáo dục vì sự sống" của Vườn Trẻ AIP.',
      },
      {
        id: 'office-brochure',
        label: 'Cô & bé trao sổ tay giới thiệu trường',
        x: 62,
        y: 68,
        story: 'Mỗi gia đình ghé thăm đều được tư vấn cặn kẽ về nhịp sinh hoạt, chuyên môn từng lớp và chính sách tuần làm quen nhẹ nhàng cho bé.',
      },
      {
        id: 'office-lounge',
        label: 'Góc bàn ghế gỗ tiếp đón phụ huynh',
        x: 24,
        y: 74,
        story: 'Không gian trò chuyện gần gũi như phòng khách gia đình để ba mẹ chia sẻ riêng về tính cách và nhu cầu của con.',
      },
    ],
  },
  {
    id: 'san-choi',
    order: '08',
    name: 'Sân Chơi Thiên Nhiên',
    shortLabel: 'Sân Chơi',
    subtitle: 'Bên phải sân trước · Nhà gỗ cầu trượt, Hố cát trắng, Bếp gỗ, Ao cá & Vườn rau',
    roleLine: 'Các bé vui chơi cùng đồ chơi gỗ mộc, hố cát trắng & chăm luống rau xanh',
    floorLabel: 'Ngoài sân · Tầng trệt',
    image: SCENE_MEDIA.playground,
    imageAlt: 'Tranh màu nước Steiner sân chơi Vườn Trẻ AIP với các bé tưới luống rau xanh, nhà gỗ 2 tầng, cầu trượt, hố cát trắng và bếp gỗ',
    atmosphereNote: {
      morning: 'Các bé mang bình nhỏ tưới luống rau xanh dọc lối đá rồi ùa vào nhà gỗ, cầu trượt và hố cát trắng nắng dịu.',
      sunset: 'Nắng chiều xiên qua giàn dây leo phủ mát nhà gỗ, tiếng cười vẫn rộn ràng bên bếp đồ hàng và sân cát.',
    },
    intro:
      'Rẽ phải từ sân trước theo lối lát đá uốn cong là Sân chơi giàu chất thiên nhiên của các bé Vườn Trẻ AIP: dãy chậu rau xanh bé tự chăm, nhà gỗ 2 tầng có leo núi – bảng đen – cầu trượt gỗ, ao cá nhỏ, kệ bếp nấu ăn đồ hàng bằng gỗ và sân cát trắng hình bán nguyệt.',
    hotspots: [],
  },
  {
    id: 'trung-bay',
    order: '09',
    name: 'Khu Lưu Bút & Kỷ Niệm',
    shortLabel: 'Lưu Bút & Kỷ Niệm',
    subtitle: 'Góc vườn bên cổng trắng · Sản phẩm trưng bày của con, Sổ lưu bút & Sự kiện',
    roleLine: 'Trưng bày tranh & thủ công của bé, viết Sổ lưu bút trực tuyến & xem lễ hội trường',
    floorLabel: 'Ngoài sân · Tầng trệt',
    image: SCENE_MEDIA.memoryGallery,
    imageAlt: 'Tranh màu nước Steiner Khu Lưu Bút và Kỷ Niệm với giá vẽ tranh Trái Đất của bé, bàn khăn caro xanh và ba mẹ cùng bé viết sổ lưu bút',
    atmosphereNote: {
      morning: 'Dưới giàn hoa vàng nở rộ bên cổng trắng kết vòng hoa, các bức tranh của bé và quyển sổ lưu bút mở sẵn đón những dòng chữ yêu thương.',
      sunset: 'Ánh chiều rọi ấm lên hàng tranh nhỏ treo dọc hàng rào và góc bàn trắng nơi ba mẹ cùng bé ghi lại kỷ niệm.',
    },
    intro:
      'Ngay bên cổng sắt trắng kết vòng hoa và vòm dây leo hoa vàng là Khu Lưu Bút & Kỷ Niệm — nơi kết hợp giữa góc trưng bày tôn vinh các tác phẩm của con ("Trái Đất này là của chúng mình", tranh màu nước, hình giấy cắt tay) cùng Sổ lưu bút trực tuyến lưu giữ những lời nhắn yêu thương từ ba mẹ và khách ghé thăm.',
    hotspots: [
      {
        id: 'memory-easel',
        label: 'Giá vẽ "Trái Đất này là của chúng mình"',
        x: 28,
        y: 68,
        story: 'Tác phẩm chung của các bạn nhỏ được trân trọng đặt trên giá gỗ ngay lối vào cùng hai bức tranh hành tinh xanh treo dọc hàng rào trắng.',
      },
      {
        id: 'memory-guestbook-table',
        label: 'Bàn khăn caro xanh & Góc viết Sổ lưu bút',
        x: 46,
        y: 82,
        story: 'Chiếc bàn khăn caro xanh đặt sổ lưu bút và khay thủ công ngay cạnh bàn trắng nơi ba mẹ cùng con ngồi lại ghi cảm nhận — mời bạn mở tab Sổ lưu bút ngay bên dưới.',
      },
      {
        id: 'memory-fence-gallery',
        label: 'Chuỗi hình giấy bé nắm tay & Cổng vòng hoa',
        x: 82,
        y: 68,
        story: 'Chuỗi hình giấy các bạn nhỏ nắm tay nhau treo dọc hàng rào gỗ bên cạnh cổng trắng kết vòng hoa chào đón mỗi dịp lễ hội của trường.',
      },
    ],
  },
];

export const CLASSROOM_PROFILES: Record<ClassroomKey, ClassroomProfile> = {
  'lop-vung': {
    zoneId: 'lop-vung',
    name: 'Lớp Vững',
    ageRange: '13 – 36 tháng (Từ độ tuổi đi vững · Tầng trệt)',
    motto: 'Chậm rãi mà chắc chắn — Xây nền tảng an toàn và tin cậy đầu đời',
    summary:
      'Nằm ngay tầng trệt thuận tiện cho những bước chân chập chững, Lớp Vững kiến tạo không gian êm ấm như vòng tay gia đình với kệ gỗ thấp và nhà vòm rèm voan dịu mắt, tôn trọng nhịp ăn ngủ tự nhiên và khuyến khích bé tự lập từ việc nhỏ nhất.',
    classSize: '10 – 12 bé / lớp',
    teacherRatio: '1 cô chăm 3 – 4 bé',
    monthlyFeeRange: '3.500.000đ – 4.500.000đ / tháng',
    methodFocus: ['Nền tảng Montessori 0–3', 'Nhịp điệu ấm áp Steiner', 'Kỷ luật tích cực không la mắng'],
    pillars: [
      {
        title: 'An toàn cảm xúc & Gắn bó dịu dàng',
        description:
          'Quá trình làm quen tôn trọng tâm lý từng bé, không tách rời đột ngột, giúp trẻ đến trường với sự an tâm và niềm vui.',
      },
      {
        title: 'Vận động thô & Khéo léo đôi tay',
        description:
          'Các hoạt động đi thăng bằng, xâu hạt gỗ, rót nước, cầm thìa giúp hoàn thiện sự phối hợp tay – mắt một cách tự nhiên.',
      },
      {
        title: 'Ngôn ngữ sống động từ đời thực',
        description:
          'Cô trò chuyện bằng ngôn ngữ chuẩn mực, giàu cảm xúc cùng đồng dao, thơ ca và sách tranh để vốn từ của bé nảy nở tự nhiên.',
      },
      {
        title: 'Tự lập từ việc nhỏ nhất',
        description:
          'Khuyến khích bé tự đi dép, cất balo, tự xúc ăn và rửa tay với những dụng cụ vừa vặn kích thước cơ thể trẻ.',
      },
    ],
    dailySchedule: [
      { time: '07:00 – 08:15', activity: 'Đón bé nhẹ nhàng · Ăn sáng ấm bụng · Trò chuyện đầu ngày' },
      { time: '08:15 – 09:30', activity: 'Hoạt động ngoài trời (hố cát trắng, tưới chậu rau, tắm nắng sớm) · Bữa phụ sáng' },
      { time: '09:30 – 10:45', activity: 'Góc học cụ Montessori 0–3 · Vận động tinh & Kể chuyện dưới nhà vòm rèm voan' },
      { time: '11:00 – 13:45', activity: 'Bữa trưa tự xúc · Vệ sinh cá nhân · Giấc ngủ trưa yên tĩnh phòng mát' },
      { time: '14:00 – 15:30', activity: 'Thức dậy · Bữa xế dinh dưỡng · Hát đồng dao, chơi đồ chơi gỗ mở' },
      { time: '15:30 – 16:30', activity: 'Dạo sân vườn chiều · Thu dọn lớp · Trả bé & trao đổi cùng ba mẹ' },
    ],
    environmentNote:
      'Phòng học tầng trệt lát gỗ ấm chân, bo tròn mọi góc cạnh, ngập tràn ánh sáng tự nhiên và trang bị điều hòa vận hành ổn định bằng hệ thống điện năng lượng mặt trời.',
  },
  'lop-nang': {
    zoneId: 'lop-nang',
    name: 'Lớp Năng',
    ageRange: '3 – 5 tuổi (Khối Mẫu giáo · Tầng 2)',
    motto: 'Khai phá tiềm năng từ nhu cầu nội tại, nguồn cảm hứng và tình yêu thương',
    summary:
      'Tọa lạc trên tầng 2 tràn ngập ánh sáng với đàn Piano, nhà cầu vồng gỗ và cửa gỗ khắc hình tán cây, Lớp Năng trao cho con "môi trường được chuẩn bị" giàu học cụ Montessori để con tự đặt câu hỏi, tự thử nghiệm và nuôi dưỡng trí tưởng tượng.',
    classSize: '14 – 16 bé / lớp',
    teacherRatio: '1 cô đồng hành 5 – 6 bé',
    monthlyFeeRange: '4.500.000đ – 5.500.000đ / tháng',
    methodFocus: ['5 góc Montessori đầy đủ', 'Piano & Màu nước ướt Steiner', 'Ngoại khóa "Để Con Được Làm"'],
    pillars: [
      {
        title: '5 lĩnh vực Montessori trọn vẹn',
        description:
          'Thực hành cuộc sống, Giác quan, Ngôn ngữ, Toán học trực quan và Văn hóa – Khoa học giúp trẻ hiểu bản chất thay vì học vẹt.',
      },
      {
        title: 'Âm nhạc Piano & Mỹ thuật màu nước',
        description:
          'Sinh hoạt vòng tròn bên tiếng đàn Piano, vẽ màu nước ướt và nặn sáp ong giúp tâm hồn trẻ dịu dàng, giàu thẩm mỹ.',
      },
      {
        title: 'Kỷ luật tích cực & Giao tiếp thấu cảm',
        description:
          'Trẻ học cách diễn đạt cảm xúc, lắng nghe bạn bè, cùng thỏa thuận quy ước lớp và giải quyết mâu thuẫn ôn hòa.',
      },
      {
        title: 'Góc thiên nhiên & Sân vườn mỗi ngày',
        description:
          'Tự tay chăm sóc những chậu cây ngoài chiếu nghỉ tầng 2, chơi cát trắng và quan sát ao cá, luống rau dưới sân.',
      },
    ],
    dailySchedule: [
      { time: '07:00 – 08:15', activity: 'Đón bé · Ăn sáng · Tưới cây Góc thiên nhiên & sinh hoạt vòng tròn bên Piano' },
      { time: '08:15 – 10:15', activity: 'Chu kỳ làm việc Montessori tập trung (Thực hành · Giác quan · Toán · Ngôn ngữ)' },
      { time: '10:15 – 11:00', activity: 'Bữa phụ sáng · Vận động ngoài sân chơi nhà gỗ, leo núi, hố cát & vườn rau' },
      { time: '11:00 – 13:45', activity: 'Bữa trưa · Tự dọn khay · Nghe nhạc nhẹ và nghỉ trưa mát mẻ' },
      { time: '14:00 – 15:30', activity: 'Bữa xế · Nghệ thuật (màu nước, sáp ong, âm nhạc) hoặc lớp "Để Con Được Làm"' },
      { time: '15:30 – 16:30', activity: 'Đọc sách dưới nhà cầu vồng · Chơi tự do ngoài sân · Đón bé về nhà' },
    ],
    environmentNote:
      'Không gian tầng 2 thoáng sáng với nhiều ô cửa sổ đón gió trời, quạt trần và điều hòa êm ái, kệ học cụ phân khu khoa học.',
  },
  'lop-thanh': {
    zoneId: 'lop-thanh',
    name: 'Lớp Thành',
    ageRange: '5 – 6 tuổi (Khối Lớp lớn · Tầng 2 liên thông)',
    motto: 'Tuổi thơ trọn vẹn — Vững vàng tâm thế tự chủ bước vào hành trình mới',
    summary:
      'Nằm liên thông trên tầng 2 với dãy tủ xanh rêu ngăn nắp và hệ học cụ đồng hồ, địa cầu, toán – ngôn ngữ Montessori nâng cao, Lớp Thành giúp các bé phát triển độ sâu tập trung, tinh thần trách nhiệm và sự tự tin nhẹ nhàng trước lớp 1.',
    classSize: '14 – 16 bé / lớp',
    teacherRatio: '1 cô đồng hành 6 – 7 bé',
    monthlyFeeRange: '5.200.000đ – 6.200.000đ / tháng',
    methodFocus: ['Dự án khám phá chuyên sâu', 'Đồng hồ, Địa cầu & Toán trực quan', 'Tâm thế vững vàng vào lớp 1'],
    pillars: [
      {
        title: 'Tư duy dự án & Giải quyết vấn đề',
        description:
          'Trẻ tự lập kế hoạch cho các dự án thực tế: chăm cây Góc thiên nhiên, làm sách tranh hay khám phá bản đồ thế giới.',
      },
      {
        title: 'Ngôn ngữ & Toán học sâu sắc không áp lực',
        description:
          'Làm quen ngữ âm, đọc hiểu câu chuyện ngắn, xem đồng hồ và tư duy số học qua giáo cụ trực quan giúp trẻ thực sự yêu việc học.',
      },
      {
        title: 'Trách nhiệm cộng đồng & Làm anh chị lớn',
        description:
          'Các bé Lớp Thành biết hỗ trợ em nhỏ Lớp Vững, tự giữ gìn ngăn tủ xanh rêu cá nhân và giữ lời hứa với tập thể.',
      },
      {
        title: 'Bản lĩnh cảm xúc trước ngưỡng cửa lớp 1',
        description:
          'Rèn khả năng quản lý thời gian, tự tin phát biểu trước lớp và giữ bình tĩnh trước thử thách mới.',
      },
    ],
    dailySchedule: [
      { time: '07:00 – 08:15', activity: 'Đón bé · Ăn sáng · Trực nhật chăm sóc cây tầng 2 & họp lớp đầu ngày' },
      { time: '08:15 – 10:15', activity: 'Học chuyên sâu (Ngôn ngữ · Toán học trực quan · Địa lý & Dự án đời sống)' },
      { time: '10:15 – 11:00', activity: 'Bữa phụ sáng · Vận động nhà gỗ, leo núi & trò chơi đồng đội ngoài sân' },
      { time: '11:00 – 13:45', activity: 'Bữa trưa · Tự phục vụ bàn ăn · Thư giãn & ngủ trưa sâu giấc' },
      { time: '14:00 – 15:30', activity: 'Bữa xế · Thủ công nâng cao, kể chuyện sáng tạo & kỹ năng sống tự lập' },
      { time: '15:30 – 16:30', activity: 'Sắp xếp tủ cá nhân · Giao lưu ngoài sân · Chào tạm biệt ba mẹ' },
    ],
    environmentNote:
      'Bố trí dãy tủ cá nhân xanh rêu, bảng từ xanh, kệ đồng hồ – địa cầu và cửa thoáng ra ban công giúp trẻ quen dần nề nếp học tập chủ động.',
  },
  'lop-ngoai-troi': {
    zoneId: 'lop-ngoai-troi',
    name: 'Lớp Học Ngoài Trời',
    ageRange: 'Tất cả các bé Vững – Năng – Thành · Thứ 4 & Thứ 6 hàng tuần',
    motto: 'Học nghệ thuật và thực hành cuộc sống giữa ánh nắng, gió trời và tán cây xanh',
    summary:
      'Vào mỗi Thứ 4 và Thứ 6 hàng tuần, khoảng sân rợp bóng cây và giàn hoa lan tím của Vườn Trẻ AIP trở thành lớp học mở. Các bé được trực tiếp vẽ tranh, nghe kể chuyện sáng tạo và thực hành những kỹ năng sống giản dị gắn liền với thiên nhiên.',
    classSize: 'Chia nhóm nhỏ 8 – 12 bé / lượt',
    teacherRatio: 'Cô chủ nhiệm & cô nghệ thuật đồng hành',
    monthlyFeeRange: 'Đã bao gồm trong chương trình chính khóa',
    methodFocus: ['Nghệ thuật sáng tạo ngoài trời', 'Thực hành cuộc sống Montessori', 'Lịch định kỳ Thứ 4 & Thứ 6'],
    pillars: [
      {
        title: 'Nghệ thuật dưới ánh sáng tự nhiên (Thứ 4)',
        description:
          'Vẽ màu nước, tạo hình lá cây – hoa rụng, kể chuyện bằng hộp tranh và tự do sáng tác dưới tán cây xanh thay vì bó hẹp trong bốn bức tường.',
      },
      {
        title: 'Thực hành cuộc sống giữa khu vườn (Thứ 6)',
        description:
          'Các bé tự pha nước trái cây, rửa và gọt củ quả mềm, chăm tưới cây xanh, gấp khăn và bày bàn ăn ngoài trời cùng bạn bè.',
      },
      {
        title: 'Đánh thức đủ 5 giác quan',
        description:
          'Cảm nhận làn gió mát, nắng lọc qua lá, mùi hương của hoa lan và âm thanh tự nhiên giúp hệ thần kinh trẻ thư giãn và tiếp thu sâu sắc.',
      },
      {
        title: 'Gắn kết liên khối & Tinh thần sẻ chia',
        description:
          'Anh chị Lớp Thành biết hỗ trợ em nhỏ Lớp Vững cầm cọ vẽ hay chuyền khay nước, tạo nên cộng đồng vườn trẻ ấm áp như anh em trong nhà.',
      },
    ],
    dailySchedule: [
      { time: 'Thứ 4 · 08:30', activity: 'Dựng giá vẽ & bàn nghệ thuật dưới tán cây · Quan sát thiên nhiên quanh sân' },
      { time: 'Thứ 4 · 09:00', activity: 'Cô kể chuyện tranh mở đầu cảm hứng · Các bé tự do vẽ tranh & tạo hình thủ công' },
      { time: 'Thứ 4 · 10:00', activity: 'Trưng bày tác phẩm vừa vẽ tại Khu Lưu bút & Kỷ niệm · Kể lại câu chuyện bức tranh' },
      { time: 'Thứ 6 · 08:30', activity: 'Chuẩn bị tạp dề, bàn gỗ ngoài trời & giỏ nguyên liệu tươi từ vườn và bếp' },
      { time: 'Thứ 6 · 09:00', activity: 'Thực hành cuộc sống: chăm rau, pha nước mát, làm bánh đơn giản hoặc dệt thủ công' },
      { time: 'Thứ 6 · 10:00', activity: 'Cùng nhau thưởng thức thành quả, tự rửa cất dụng cụ và giữ gìn sân vườn sạch đẹp' },
    ],
    environmentNote:
      'Tổ chức ngay khoảng sân rợp bóng cây bên cổng số 33 và giàn hoa lan tím; linh hoạt chuyển vào sảnh mái kính thoáng gió nếu trời mưa.',
  },
};

export const WEEKLY_MENU: DailyMenu[] = [
  {
    dayKey: 'thu-2',
    dayLabel: 'Thứ 2',
    theme: 'Khởi đầu tuần mới thanh ngọt',
    meals: [
      {
        slot: 'Bữa sáng',
        time: '07:30',
        dish: 'Phở gà ta xé phay nước dùng xương hầm rau củ',
        nutritionNote: 'Đạm dễ tiêu · Giàu năng lượng buổi sáng',
      },
      {
        slot: 'Bữa phụ sáng',
        time: '09:45',
        dish: 'Sữa hạt sen bí đỏ nấu mới & đu đủ chín vườn',
        nutritionNote: 'Vitamin A tự nhiên · Không đường tinh luyện',
      },
      {
        slot: 'Bữa trưa',
        time: '11:15',
        dish: 'Cơm gạo dẻo · Cá hồi áp chảo sốt cam nhẹ · Canh rau ngót thịt bằm · Bông cải hấp',
        nutritionNote: 'Omega-3 phát triển trí não · Chất xơ rau xanh',
      },
      {
        slot: 'Bữa xế',
        time: '14:30',
        dish: 'Cháo yến mạch thịt bò bằm cà rốt & bánh chuối nướng mềm',
        nutritionNote: 'Sắt & Kali bổ sung năng lượng chiều',
      },
    ],
  },
  {
    dayKey: 'thu-3',
    dayLabel: 'Thứ 3',
    theme: 'Đậm đà hương vị vườn nhà',
    meals: [
      {
        slot: 'Bữa sáng',
        time: '07:30',
        dish: 'Bún mọc nấm hương rau thơm nấu thanh',
        nutritionNote: 'Mềm dễ ăn · Kích thích vị giác',
      },
      {
        slot: 'Bữa phụ sáng',
        time: '09:45',
        dish: 'Sữa chua nhà làm & chuối cau chín ngọt',
        nutritionNote: 'Lợi khuẩn tiêu hóa · Canxi tự nhiên',
      },
      {
        slot: 'Bữa trưa',
        time: '11:15',
        dish: 'Cơm mềm · Tôm rim đậu que · Canh bí đao nấu sườn non · Trứng hấp đậu hũ non',
        nutritionNote: 'Giàu Canxi & Đạm thực vật cân bằng',
      },
      {
        slot: 'Bữa xế',
        time: '14:30',
        dish: 'Nui sao hầm xương củ cải cà rốt & cam tươi vắt nhẹ',
        nutritionNote: 'Vitamin C tăng cường đề kháng',
      },
    ],
  },
  {
    dayKey: 'thu-4',
    dayLabel: 'Thứ 4',
    theme: 'Thực đơn xanh nhẹ nhàng',
    meals: [
      {
        slot: 'Bữa sáng',
        time: '07:30',
        dish: 'Cháo cá lóc đồng đậu xanh rau mùi',
        nutritionNote: 'Cá tươi lọc kỹ xương · Dễ hấp thu',
      },
      {
        slot: 'Bữa phụ sáng',
        time: '09:45',
        dish: 'Sữa đậu nành mè đen ấm & thanh long ruột đỏ',
        nutritionNote: 'Chất chống oxy hóa & chất xơ mát lành',
      },
      {
        slot: 'Bữa trưa',
        time: '11:15',
        dish: 'Cơm gạo lứt trộn gạo trắng · Thịt heo kho trứng cút mềm · Canh mồng tơi mướp hương',
        nutritionNote: 'Tinh bột chậm · Khoáng chất đa dạng',
      },
      {
        slot: 'Bữa xế',
        time: '14:30',
        dish: 'Bánh flan trứng gà ta ít ngọt & súp bắp gà xé',
        nutritionNote: 'Béo nhẹ tự nhiên · Bé nào cũng thích',
      },
    ],
  },
  {
    dayKey: 'thu-5',
    dayLabel: 'Thứ 5',
    theme: 'Phong phú sắc màu tự nhiên',
    meals: [
      {
        slot: 'Bữa sáng',
        time: '07:30',
        dish: 'Hủ tiếu nam vang nấu mềm với thịt nạc & trứng cút',
        nutritionNote: 'Hương vị quen thuộc · Đủ nhóm chất',
      },
      {
        slot: 'Bữa phụ sáng',
        time: '09:45',
        dish: 'Sinh tố bơ sữa tươi không đường & táo cắt lát',
        nutritionNote: 'Chất béo tốt cho phát triển não bộ',
      },
      {
        slot: 'Bữa trưa',
        time: '11:15',
        dish: 'Cơm dẻo · Gà kho gừng nghệ thơm nhẹ · Canh chua cá điêu hồng không cay · Đậu bắp luộc',
        nutritionNote: 'Kháng viêm tự nhiên · Dễ tiêu hóa',
      },
      {
        slot: 'Bữa xế',
        time: '14:30',
        dish: 'Chè đậu xanh phổ tai hạt chia ít đường & bánh mì bơ tỏi mềm',
        nutritionNote: 'Thanh mát buổi chiều nắng',
      },
    ],
  },
  {
    dayKey: 'thu-6',
    dayLabel: 'Thứ 6',
    theme: 'Ngày hội ẩm thực cuối tuần',
    meals: [
      {
        slot: 'Bữa sáng',
        time: '07:30',
        dish: 'Bánh canh chả cá thu tươi rau củ hầm',
        nutritionNote: 'Sợi mềm vừa miệng · Giàu đạm biển',
      },
      {
        slot: 'Bữa phụ sáng',
        time: '09:45',
        dish: 'Sữa bắp non tự xay & xoài chín cát ngọt',
        nutritionNote: 'Ngọt tự nhiên không phụ gia',
      },
      {
        slot: 'Bữa trưa',
        time: '11:15',
        dish: 'Cơm cuộn rong biển mềm kiểu Nhật · Thịt viên sốt cà chua tươi · Canh rong biển đậu hũ',
        nutritionNote: 'Trình bày sinh động · Bé hào hứng tự ăn',
      },
      {
        slot: 'Bữa xế',
        time: '14:30',
        dish: 'Khoai lang mật hấp mềm & sữa hạt điều ca cao nhẹ',
        nutritionNote: 'Năng lượng bền bỉ cho giờ chơi chiều',
      },
    ],
  },
];

export const KITCHEN_SAFETY_PILLARS = [
  {
    title: 'Nguyên liệu tươi nhập mỗi sáng',
    description: 'Thịt cá, trứng gà và rau củ theo mùa được chọn từ nguồn cung cấp uy tín, kiểm định đầu vào hằng ngày và nấu hết trong ngày.',
  },
  {
    title: 'Quy trình bếp một chiều khép kín',
    description: 'Tách biệt hoàn toàn khu tiếp nhận – sơ chế – chế biến – chia thức ăn chín; dụng cụ nhà trẻ và mẫu giáo được tiệt trùng riêng.',
  },
  {
    title: 'Lưu mẫu thực phẩm đủ 24 giờ',
    description: 'Mỗi món ăn đều được niêm phong lưu mẫu theo đúng quy định an toàn thực phẩm mầm non để phụ huynh hoàn toàn an tâm.',
  },
  {
    title: 'Không bột ngọt · Hỗ trợ riêng bé dị ứng',
    description: 'Nêm vị ngọt tự nhiên từ rau củ và xương hầm; nhà bếp có danh sách theo dõi riêng và chế biến phần ăn thay thế cho bé có cơ địa dị ứng.',
  },
];

export const PLAYGROUND_TOYS: PlaygroundItem[] = [
  {
    id: 'toy-garden',
    name: 'Dãy chậu cỏ & rau xanh bé tự trồng',
    zoneTag: 'Góc Vườn Rau',
    ageGroup: 'Phù hợp 18 tháng – 6 tuổi',
    material: 'Chậu gỗ vừa tầm tay bé · Đất sạch hữu cơ & bình tưới nhỏ',
    benefit: 'Nuôi dưỡng lòng kiên nhẫn, hiểu chu trình sự sống và yêu thiên nhiên',
    description:
      'Nằm dọc theo lối đá bước vào sân chơi, mỗi sáng các bé cùng cô tưới nước, nhặt lá úa và quan sát cà chua, rau xanh lớn lên từng ngày.',
    x: 24,
    y: 66,
  },
  {
    id: 'toy-climber',
    name: 'Nhà gỗ 2 tầng tích hợp leo núi & bảng đen',
    zoneTag: 'Nhà Gỗ Vận Động',
    ageGroup: 'Phù hợp 2 – 6 tuổi',
    material: 'Gỗ tự nhiên chà mịn bo tròn · Đường leo núi nghiêng an toàn dưới giàn dây leo',
    benefit: 'Phát triển sức mạnh cơ lõi, khả năng giữ thăng bằng và bản lĩnh vượt thử thách',
    description:
      'Ngôi nhà gỗ hai tầng dưới tán dây leo xanh mát tích hợp tường leo núi nghiêng, bảng đen vẽ phấn và góc trú ẩn cổ tích bên trong.',
    x: 52,
    y: 34,
  },
  {
    id: 'toy-slide',
    name: 'Cầu trượt gỗ mộc thủ công',
    zoneTag: 'Cầu Trượt Gỗ',
    ageGroup: 'Phù hợp 18 tháng – 6 tuổi',
    material: 'Mặt gỗ xử lý nhẵn mịn tự nhiên · Độ dốc dịu êm cho trẻ mầm non',
    benefit: 'Kích thích hệ tiền đình, phối hợp vận động toàn thân và học chờ lượt',
    description:
      'Gắn liền với nhà gỗ, mặt trượt bằng gỗ tự nhiên không bị nóng rát dưới nắng như nhựa hay kim loại, mang lại tiếng cười giòn tan mỗi giờ chơi.',
    x: 63,
    y: 44,
  },
  {
    id: 'toy-sandpit',
    name: 'Sân cát trắng hình bán nguyệt',
    zoneTag: 'Sân Cát Trắng',
    ageGroup: 'Phù hợp 13 tháng – 6 tuổi',
    material: 'Cát trắng sạch sàng mịn · Viền gỗ bo tròn an toàn',
    benefit: 'Đánh thức xúc giác, trí tưởng tượng sáng tạo và phối hợp vận động tinh',
    description:
      'Khu vực cát trắng rộng rãi được các bé yêu thích nhất mỗi giờ chơi ngoài trời — nơi các bạn nhỏ cùng xúc cát, xây lâu đài và làm bánh cát.',
    x: 72,
    y: 78,
  },
  {
    id: 'toy-mudkitchen',
    name: 'Kệ bếp nấu ăn gỗ & Góc ao cá nhỏ',
    zoneTag: 'Bếp Gỗ & Ao Cá',
    ageGroup: 'Phù hợp 18 tháng – 6 tuổi',
    material: 'Kệ gỗ mộc với nồi chảo mini thật · Góc ao cá hoa súng rợp bóng cây',
    benefit: 'Khơi gợi trò chơi nhập vai đời thực, giao tiếp bạn bè và tình yêu sinh vật',
    description:
      'Ngay cạnh sân cát là kệ bếp nấu ăn đồ hàng bằng gỗ đầy đủ chén nồi nhỏ cùng góc ao cá hoa súng yên bình dưới bóng cây xanh.',
    x: 88,
    y: 64,
  },
];

export const STUDENT_ARTWORKS: StudentArtwork[] = [
  {
    id: 'art-1',
    title: 'Trái Đất Này Là Của Chúng Mình',
    studentLabel: 'Tác phẩm chung Lớp Học Ngoài Trời',
    className: 'Lớp Ngoài Trời · Thứ 4',
    category: 'mau-nuoc',
    categoryLabel: 'Vẽ màu nước',
    story: 'Bức tranh tập thể các bạn nhỏ cùng vẽ dưới tán cây xanh sân trước và trưng bày trang trọng trên giá vẽ gỗ tại Khu Lưu bút & Kỷ niệm.',
    palette: ['#7295A0', '#7D9E7E', '#F4EFE4'],
    motif: 'sun',
  },
  {
    id: 'art-2',
    title: 'Gia Đình Chú Sâu Xanh',
    studentLabel: 'Bé An Nhiên · 2,5 tuổi',
    className: 'Lớp Vững',
    category: 'sap-ong',
    categoryLabel: 'Sáp ong & Đất sét',
    story: 'Nặn từ sáp ong tự nhiên ấm mềm trong lòng bàn tay sau khi bé bắt gặp chú sâu nhỏ dưới tán cây táo.',
    palette: ['#869E81', '#C29A6D', '#F2ECE0'],
    motif: 'leaf',
  },
  {
    id: 'art-3',
    title: 'Ngôi Nhà Gỗ Có Cửa Sổ Tròn',
    studentLabel: 'Bé Gia Bảo · 5,5 tuổi',
    className: 'Lớp Thành',
    category: 'thu-cong',
    categoryLabel: 'Thủ công thiên nhiên',
    story: 'Ghép từ cành cây khô nhặt trong sân trường, lá khô ép phẳng và sợi dây gai mềm.',
    palette: ['#A98467', '#5D7A6E', '#F5EFE4'],
    motif: 'house',
  },
  {
    id: 'art-4',
    title: 'Ao Cá Nhỏ Cạnh Nhà Gỗ',
    studentLabel: 'Bé Thảo Vy · 4,5 tuổi',
    className: 'Lớp Năng',
    category: 'mau-nuoc',
    categoryLabel: 'Vẽ màu nước',
    story: 'Ba sắc xanh dịu loang tự nhiên theo cảm nhận của bé sau giờ ngắm cá bơi dưới tán lá.',
    palette: ['#7295A0', '#8CA892', '#ECEFEA'],
    motif: 'stream',
  },
  {
    id: 'art-5',
    title: 'Chiếc Đèn Sao Mùa Đông',
    studentLabel: 'Nhóm anh chị Lớp Thành',
    className: 'Lớp Thành',
    category: 'thu-cong',
    categoryLabel: 'Thủ công thiên nhiên',
    story: 'Giấy nến thấm màu thực vật gấp thành ngôi sao 5 cánh treo mừng Lễ hội Mùa Đông cùng ba mẹ.',
    palette: ['#C8915C', '#4E6B5E', '#F6EFE3'],
    motif: 'lantern',
  },
  {
    id: 'art-6',
    title: 'Nhánh Hoa Lan Tím Tặng Mẹ',
    studentLabel: 'Bé Mộc Miên · 3 tuổi',
    className: 'Lớp Vững',
    category: 'sap-ong',
    categoryLabel: 'Sáp ong & Đất sét',
    story: 'Lấy cảm hứng từ giàn hoa lan tím bên cổng trường, in dấu vân tay nhỏ xíu mang hương sáp ong dịu.',
    palette: ['#B38FA0', '#859E82', '#F5EFE7'],
    motif: 'flower',
  },
];

export const SCHOOL_EVENTS: SchoolEventItem[] = [
  {
    id: 'evt-de-con-duoc-lam',
    title: 'Lớp Ngoại Khóa "Để Con Được Làm"',
    seasonLabel: 'Tổ chức định kỳ hằng tuần & theo mùa',
    category: 'Ngoại khóa đặc trưng',
    summary:
      'Chương trình mang đậm tinh thần Steiner–Waldorf giúp trẻ trực tiếp trải nghiệm đời sống thực: tự làm bánh, đan len, làm vườn, mộc thủ công và cảm nhận trọn vẹn nhịp điệu bốn mùa.',
    highlights: ['Rèn đôi tay khéo léo & tính tự lập', 'Mở rộng cho cả bé ngoài trường đăng ký trải nghiệm'],
    isFeatured: true,
  },
  {
    id: 'evt-van-hoa-viet',
    title: 'Lễ Hội Văn Hóa Việt & Lễ Hội Theo Mùa',
    seasonLabel: 'Sự kiện thường niên tại sân vườn',
    category: 'Lễ hội truyền thống',
    summary:
      'Các bé cùng ba mẹ hòa mình vào Lễ hội Mùa Đông, Lễ hội Văn hóa Việt với áo bà ba mộc mạc, làm bánh, kịch rối và các trò chơi dân gian đầy ắp tiếng cười.',
    highlights: ['Nuôi dưỡng tình yêu bản sắc Việt từ tuổi thơ', 'Gắn kết gia đình qua gian hàng quê nhà'],
  },
  {
    id: 'evt-hoi-thao-0-7',
    title: 'Hội Thảo "Đồng Hành Cùng Con Từ 0 Lên 7 Tuổi"',
    seasonLabel: 'Chuyên đề dành cho phụ huynh',
    category: 'Góc phụ huynh',
    summary:
      'Không gian trò chuyện gần gũi giúp ba mẹ hiểu sâu đặc điểm tâm sinh lý 7 năm đầu đời, thực hành kỷ luật tích cực và đồng bộ nhịp sinh hoạt giữa gia đình với nhà trường.',
    highlights: ['Giải đáp trực tiếp tình huống thực tế của ba mẹ', 'Chia sẻ tài liệu nuôi dạy con thuận tự nhiên'],
  },
  {
    id: 'evt-so-cap-cuu',
    title: 'Tập Huấn Sơ Cấp Cứu Trẻ Nhỏ (Cùng BV Đa Khoa Xuyên Á)',
    seasonLabel: 'Hoạt động định kỳ vì an toàn của bé',
    category: 'An toàn & Sức khỏe',
    summary:
      'Đội ngũ giáo viên Vườn Trẻ AIP và phụ huynh tham gia thực hành kỹ năng xử trí hóc dị vật, hạ sốt và sơ cấp cứu cơ bản dưới sự hướng dẫn của bác sĩ Bệnh viện Đa khoa Xuyên Á.',
    highlights: ['100% giáo viên cập nhật kỹ năng chuẩn y khoa', 'Lan tỏa kiến thức an toàn cho phụ huynh'],
  },
  {
    id: 'evt-chao-he',
    title: 'Hành Trình "Chào Hè Rực Rỡ"',
    seasonLabel: 'Mùa hè tháng 6 – tháng 8',
    category: 'Trải nghiệm mùa hè',
    summary:
      'Chuỗi hoạt động ngoài trời sôi nổi: chơi nước – chơi cát trắng, khám phá thực vật, ngày hội thể thao gỗ và tuần trải nghiệm làm quen dành cho học sinh mới.',
    highlights: ['Chính sách tuần học thử trải nghiệm thân thiện', 'Tăng cường vận động và sức đề kháng tự nhiên'],
  },
];

export const INITIAL_FACEBOOK_POSTS: CuratedNewsPost[] = [
  {
    id: 'fb-seed-1',
    title: 'Tuyển sinh các bé Lớp Vững, Lớp Năng, Lớp Thành — Mời ba mẹ đăng ký tuần trải nghiệm',
    summary:
      'Vườn Trẻ AIP tiếp tục đón các bé từ độ tuổi đi vững (13 tháng) đến 6 tuổi vào 3 phân khu lớp học ngập nắng. Ba mẹ có thể đặt lịch ghé trường tham quan thực tế và cho con tham gia tuần làm quen dịu dàng.',
    category: 'tuyen-sinh',
    facebookUrl: 'https://www.facebook.com/vuontreaip',
    publishedLabel: 'Cập nhật mới · Fanpage Vườn Trẻ AIP',
    isDefaultSeed: true,
  },
  {
    id: 'fb-seed-2',
    title: 'Nhật ký lớp ngoại khóa "Để Con Được Làm": Đôi tay nhỏ tự làm bánh và chăm vườn rau',
    summary:
      'Không gì bằng niềm vui trên gương mặt con khi tự mình nhào bột, tưới nước cho luống rau xanh trước sân và đem khoe ba mẹ lúc chiều về. Mỗi việc nhỏ đều gieo hạt mầm tự tin bền bỉ.',
    category: 'hoat-dong',
    facebookUrl: 'https://www.facebook.com/vuontreaip',
    publishedLabel: 'Hoạt động tuần · Fanpage Vườn Trẻ AIP',
    isDefaultSeed: true,
  },
  {
    id: 'fb-seed-3',
    title: 'Lễ hội Mùa Đông & Lễ hội Văn hóa Việt tại Vườn Trẻ AIP: Ký ức ấm áp cho tuổi thơ',
    summary:
      'Sân trường rộn ràng vở kịch nhỏ, bàn trà bánh, trao đổi quà cho nhau và những trò chơi dân gian kết nối các gia đình cùng các cô giáo.',
    category: 'su-kien',
    facebookUrl: 'https://www.facebook.com/vuontreaip',
    publishedLabel: 'Sự kiện nổi bật · Fanpage Vườn Trẻ AIP',
    isDefaultSeed: true,
  },
  {
    id: 'fb-seed-4',
    title: 'Hội thảo "Đồng hành cùng con từ 0 lên 7 tuổi" & Tập huấn Sơ cấp cứu cùng BV Xuyên Á',
    summary:
      'Cảm ơn ba mẹ đã dành thời gian cùng Vườn Trẻ AIP lắng nghe những chia sẻ sâu sắc về tâm lý đầu đời và thực hành kỹ năng sơ cấp cứu an toàn cho trẻ nhỏ.',
    category: 'phu-huynh',
    facebookUrl: 'https://www.facebook.com/vuontreaip',
    publishedLabel: 'Góc phụ huynh · Fanpage Vườn Trẻ AIP',
    isDefaultSeed: true,
  },
];

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  'hoat-dong': 'Hoạt động tuần',
  'tuyen-sinh': 'Tuyển sinh',
  'phu-huynh': 'Góc phụ huynh',
  'su-kien': 'Sự kiện',
};

export const TUITION_ESTIMATE_CONFIG = {
  'lop-vung': {
    label: 'Lớp Vững (13 – 36 tháng · Tầng trệt)',
    baseMonthlyFee: 4000000,
    rangeText: '3.500.000đ – 4.500.000đ / tháng',
  },
  'lop-nang': {
    label: 'Lớp Năng (3 – 5 tuổi · Tầng 2)',
    baseMonthlyFee: 5000000,
    rangeText: '4.500.000đ – 5.500.000đ / tháng',
  },
  'lop-thanh': {
    label: 'Lớp Thành (5 – 6 tuổi · Tầng 2)',
    baseMonthlyFee: 5700000,
    rangeText: '5.200.000đ – 6.200.000đ / tháng',
  },
} as const;

export function getRecommendedClassByAge(ageMonths: number): 'lop-vung' | 'lop-nang' | 'lop-thanh' {
  if (ageMonths < 36) return 'lop-vung';
  if (ageMonths < 60) return 'lop-nang';
  return 'lop-thanh';
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}
