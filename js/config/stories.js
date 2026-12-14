/**
 * Dynamic Storyline Library:
 * - Individual 2-chapter Hero Journeys for Single-Player Campaign (Đánh Đơn)
 * - Pairwise Rivalry & Mirror-Match Stories for 2P Solo (Đánh Đôi)
 */

export const SINGLE_STORIES = {
  fire_dragon: {
    duration: 13.0,
    chapters: [
      {
        start: 0.0,
        end: 6.5,
        kicker: 'CỐT TRUYỆN RIÊNG · XÍCH VIÊM LONG',
        title: 'NGỌN LỬA BỊ ĐÁNH CẮP',
        lines: [
          'Ngọn Lửa Tổ từng rực cháy trong tim Xích Viêm Long đã bị Hắc Long Hỗn Mang hút cạn một nửa,',
          'biến Núi Lửa cổ xưa thành Thung Lũng Tro Tàn đầy rẫy Hắc Lang và Hỏa Khuyển Cerberus.',
        ],
        accent: '#ff5226',
        visual: 'HERO_SOLO',
      },
      {
        start: 6.5,
        end: 13.0,
        kicker: 'CHƯƠNG I · THUNG LŨNG TRO TÀN',
        title: 'HÀNH TRÌNH ĐÒI LẠI CỘI NGUỒN',
        lines: [
          'Giữa biển tro tàn, Xích Viêm Long tung cánh thề thiêu rụi toàn bộ 3 vùng đất bị nguyền rủa',
          'để giành lại mảnh Thánh Ấn Hỏa Nguyên và đối mặt kẻ thù cuối cùng trên Đỉnh Thánh Điện!',
        ],
        accent: '#ffa238',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
  ice_dragon: {
    duration: 13.0,
    chapters: [
      {
        start: 0.0,
        end: 6.5,
        kicker: 'CỐT TRUYỆN RIÊNG · HÀN SƯƠNG LONG',
        title: 'LỜI NGUYỀN VỰC SÂU BĂNG GIÁ',
        lines: [
          'Vương quốc Băng Hà của Hàn Sương Long bị quân đoàn quái vật xâm chiếm sau Đêm Nhật Thực Đỏ.',
          'Xà Vương Hydra đã đầu độc dòng sông băng cổ đại, biến các Hộ Vệ thành tay sai vô hồn.',
        ],
        accent: '#45d4ff',
        visual: 'HERO_SOLO',
      },
      {
        start: 6.5,
        end: 13.0,
        kicker: 'CHƯƠNG I · KHỞI HÀNH TỪ BIÊN GIỚI LỬA',
        title: 'PHÁ BĂNG ĐOẠT ẤN',
        lines: [
          'Hàn Sương Long rời khỏi Bắc Cực, quyết tâm quét sạch Thung Lũng Tro Tàn làm bước đệm',
          'trước khi thanh trừng Hydra và khôi phục sự thuần khiết của Thánh Ấn Ngũ Nguyên!',
        ],
        accent: '#8cf0ff',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
  bolt_dragon: {
    duration: 13.0,
    chapters: [
      {
        start: 0.0,
        end: 6.5,
        kicker: 'CỐT TRUYỆN RIÊNG · LÔI ĐẾ LONG',
        title: 'SẤM SÉT PHÁN QUYẾT',
        lines: [
          'Là kẻ canh giữ bầu trời Cửu Thiên, Lôi Đế Long cảm nhận rõ luồng hắc khí đang xé nát tầng mây.',
          'Quái thú từ Địa Ngục và Hư Không đã phá vỡ phong ấn, đe dọa nhấn chìm toàn cõi Long Giới.',
        ],
        accent: '#c46bff',
        visual: 'HERO_SOLO',
      },
      {
        start: 6.5,
        end: 13.0,
        kicker: 'CHƯƠNG I · LÔI ĐÌNH GIÁNG THẾ',
        title: 'KHÔNG KẺ NÀO THOÁT KHỎI THIÊN LÔI',
        lines: [
          'Với tốc độ như chớp giật và uy lực Lôi Đế Thiên Phạt, Lôi Đế Long lao thẳng xuống Thung Lũng Tro Tàn,',
          'quyết tiêu diệt từng tên trùm qua 3 Chương để chấm dứt kỷ nguyên hỗn mang!',
        ],
        accent: '#e2a6ff',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
  wind_dragon: {
    duration: 13.0,
    chapters: [
      {
        start: 0.0,
        end: 6.5,
        kicker: 'CỐT TRUYỆN RIÊNG · THANH PHONG LONG',
        title: 'NGỌN GIÓ TỰ DO NỔI DẬY',
        lines: [
          'Thanh Phong Long từng sống ẩn dật trên đỉnh mây ngàn, nhưng khói độc từ Thung Lũng Tro Tàn',
          'và bão tố của Điểu Yêu đã nhuộm đen bầu trời trong xanh suốt nhiều thập kỷ.',
        ],
        accent: '#46e696',
        visual: 'HERO_SOLO',
      },
      {
        start: 6.5,
        end: 13.0,
        kicker: 'CHƯƠNG I · CUỒNG PHONG QUÉT SẠCH',
        title: 'TRẢ LẠI BẦU TRỜI NGŨ GIỚI',
        lines: [
          'Dang rộng đôi cánh ngọc lục bảo, Thanh Phong Long thổi bùng cơn lốc thanh tẩy —',
          'vượt qua 9 quái vật thần thoại để đưa bầu trời trở về ánh sáng ban sơ!',
        ],
        accent: '#8affc4',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
  earth_dragon: {
    duration: 13.0,
    chapters: [
      {
        start: 0.0,
        end: 6.5,
        kicker: 'CỐT TRUYỆN RIÊNG · NHAM THẠCH LONG',
        title: 'LỜI THỀ BẤT ĐỘNG SƠN',
        lines: [
          'Nham Thạch Long là vị cổ thần bảo hộ nền móng của Thánh Điện Ngũ Nguyên.',
          'Khi mặt đất rung chuyển dưới bước chân của Cerberus, Behemoth và Hắc Long, vị Sơn Thần buộc phải thức tỉnh.',
        ],
        accent: '#ffb845',
        visual: 'HERO_SOLO',
      },
      {
        start: 6.5,
        end: 13.0,
        kicker: 'CHƯƠNG I · ĐỊA CHẤN TRỪNG PHẠT',
        title: 'NGHIỀN NÁT BÓNG TỐI',
        lines: [
          'Từng bước chân nặng như núi đổ, Nham Thạch Long tiến vào Thung Lũng Tro Tàn',
          'để tái lập trật tự mặt đất và đòi lại Thánh Ấn từ tay Hắc Long Hỗn Mang!',
        ],
        accent: '#ffd480',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
};

const VERSUS_CONFLICTS = {
  'FIRE|ICE': {
    title: 'BĂNG HỎA BẤT DUNG',
    lines: [
      'Lửa thiêu đốt vạn vật và Băng đóng kín thời gian chưa từng tồn tại chung một bầu trời.',
      'Chạm trán trên Võ Đài Bóng Tối, chỉ một nguyên tố được phép tồn tại sau trận tử chiến này!',
    ],
    accent: '#ff8a5c',
  },
  'BOLT|FIRE': {
    title: 'HỎA LÔI PHẦN THIÊN',
    lines: [
      'Xích Viêm Long mang lửa địa tâm, Lôi Đế Long nắm giữ sấm sét cửu thiên.',
      'Cả hai đều tự xưng là sức mạnh hủy diệt tối thượng — trận chiến định đoạt ai mới là Bá Chủ!',
    ],
    accent: '#d97aff',
  },
  'FIRE|WIND': {
    title: 'PHONG HỎA LIÊU NGUYÊN',
    lines: [
      'Gió có thể thổi bùng ngọn lửa, nhưng cũng có thể dập tắt mọi tàn tro.',
      'Thanh Phong Long chặn bước Xích Viêm Long để ngăn biển lửa thiêu rụi cánh rừng nguyên sinh!',
    ],
    accent: '#66f0a8',
  },
  'EARTH|FIRE': {
    title: 'NHAM THẠCH ĐỐI LỬA THIÊNG',
    lines: [
      'Lửa sinh từ lòng đất, nhưng Nham Thạch Long không chấp nhận sự cuồng bạo của Xích Viêm.',
      'Mặt đất rung chuyển, dung nham sôi trào — ai sẽ là chúa tể thực sự của núi lửa?',
    ],
    accent: '#ffae42',
  },
  'BOLT|ICE': {
    title: 'HÀN BĂNG GẶP THIÊN LÔI',
    lines: [
      'Giáp băng vĩnh cửu đối đầu tốc độ sấm sét xuyên phá mọi phòng tuyến.',
      'Trên võ đài tĩnh lặng, một bên kiên cố như núi băng, một bên nhanh như tia chớp!',
    ],
    accent: '#6ee0ff',
  },
  'ICE|WIND': {
    title: 'BÃO TUYẾT CỬU THIÊN',
    lines: [
      'Ngọn gió tự do của Thanh Phong bị luồng hàn khí của Hàn Sương Long đóng băng giữa tầng mây.',
      'Trận quyết đấu giữa hai bậc thầy không chiến sẽ làm rung chuyển toàn bộ bầu trời!',
    ],
    accent: '#5ce8d8',
  },
  'EARTH|ICE': {
    title: 'SƠN HÀ ĐỐI BĂNG HÀ',
    lines: [
      'Hai pháo đài kiên cố nhất Ngũ Giới chạm trán: Giáp Băng phản chấn đối đầu Bất Động Sơn.',
      'Một trận thư hùng sức mạnh thuần túy — nơi kẻ lùi bước đầu tiên sẽ tan vỡ!',
    ],
    accent: '#8cd8ff',
  },
  'BOLT|WIND': {
    title: 'TRANH ĐOẠT BẦU TRỜI',
    lines: [
      'Bầu trời chỉ có một vị vua: Cơn lốc Thanh Phong hay Tia chớp Lôi Đế?',
      'Hai Chiến Long nhanh nhất Long Giới lao vào nhau trong cuộc rượt đuổi tốc độ ánh sáng!',
    ],
    accent: '#a288ff',
  },
  'BOLT|EARTH': {
    title: 'THIÊN LÔI CHẤN ĐỊA',
    lines: [
      'Sét đánh xé trời nhưng mặt đất vẫn sừng sững bất động.',
      'Lôi Đế Long và Nham Thạch Long bước lên võ đài để chứng minh: Tốc độ hay Sức nặng sẽ chiến thắng!',
    ],
    accent: '#e0b055',
  },
  'EARTH|WIND': {
    title: 'GIÓ LỐC ĐỐI SƠN THẦN',
    lines: [
      'Thanh Phong nhẹ như mây trời, Nham Thạch vững như Thái Sơn.',
      'Cuộc đối đầu kinh điển giữa sự linh hoạt tuyệt đối và sức mạnh nghiền nát không thể cản phá!',
    ],
    accent: '#78e088',
  },
};

export function getSingleDragonStory(dragon) {
  return SINGLE_STORIES[dragon.id] || SINGLE_STORIES.fire_dragon;
}

export const CHAPTER_TRANSITION_STORIES = {
  2: {
    duration: 7.5,
    chapters: [
      {
        start: 0.0,
        end: 7.5,
        kicker: 'VƯỢT QUA CHƯƠNG I · TIẾN VÀO CHƯƠNG II',
        title: 'VỰC SÂU BĂNG GIÁ & SẤM SÉT',
        lines: [
          'Hỏa Khuyển Cerberus đã gục ngã! Phía trước bạn là Vực Sâu Băng Giá lạnh thấu xương —',
          'nơi Điểu Yêu Bão Tố, Hộ Vệ Băng và Xà Vương Bảy Đầu Hydra đang rình rập!',
        ],
        accent: '#45d4ff',
        visual: 'HERO_SOLO',
      },
    ],
  },
  3: {
    duration: 7.5,
    chapters: [
      {
        start: 0.0,
        end: 7.5,
        kicker: 'VƯỢT QUA CHƯƠNG II · CHƯƠNG CUỐI CÙNG',
        title: 'ĐỈNH THÁNH ĐIỆN NGŨ NGUYÊN',
        lines: [
          'Xà Vương Hydra đã bị thanh tẩy! Bạn bay thẳng lên Đỉnh Thánh Điện Hỗn Mang —',
          'vượt qua Ma Pháp Sư Hư Không, Cự Thú Behemoth để quyết chiến Trùm Cuối Hắc Long Hỗn Mang!',
        ],
        accent: '#d47aff',
        visual: 'BOSS_PREVIEW',
      },
    ],
  },
};

export function getVersusStory(d1, d2) {
  if (d1.id === d2.id) {
    return {
      duration: 9.0,
      chapters: [
        {
          start: 0.0,
          end: 9.0,
          kicker: `ĐỐI ĐẦU ĐỊNH MỆNH · ${d1.name.toUpperCase()} VS BẢN THỂ PHẢN CHIẾU`,
          title: 'THỬ THÁCH GƯƠNG SOI',
          lines: [
            `Hai bản thể mang cùng dòng máu ${d1.name} cùng lúc xuất hiện trên Võ Đài Bóng Tối.`,
            'Để chứng minh ai mới là Chân Long duy nhất, chỉ có kỹ năng của hai vị Long Chủ mới định đoạt được!',
          ],
          accent: d1.eyeColor || '#ffd98e',
          visual: 'VERSUS_CLASH',
        },
      ],
    };
  }

  const pairKey = [d1.element, d2.element].sort().join('|');
  const conflict = VERSUS_CONFLICTS[pairKey] || {
    title: 'NGŨ NGUYÊN QUYẾT ĐẤU',
    lines: [
      `${d1.name} và ${d2.name} bước lên Võ Đài Bóng Tối tranh đoạt mảnh Thánh Ấn Ngũ Nguyên.`,
      'Hai Long Chủ giơ cao đôi tay — trận tử chiến định ngôi Đệ Nhất Long Vương chính thức bắt đầu!',
    ],
    accent: '#ffd98e',
  };

  return {
    duration: 9.0,
    chapters: [
      {
        start: 0.0,
        end: 9.0,
        kicker: `ĐỐI ĐẦU NGŨ NGUYÊN · ${d1.name.toUpperCase()} VS ${d2.name.toUpperCase()}`,
        title: conflict.title,
        lines: conflict.lines,
        accent: conflict.accent,
        visual: 'VERSUS_CLASH',
      },
    ],
  };
}
