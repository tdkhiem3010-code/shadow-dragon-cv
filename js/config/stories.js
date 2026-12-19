/**
 * Comic-Book Storyline & Pre-Fight Banter Library:
 * - Multi-panel, long-form Hero Journeys (4 panels / ~38s) for Single-Player Campaign
 * - Multi-panel Rivalry Arcs (3 panels / ~26s) for all 10 2P Solo Dragon pairings + Mirror Match
 * - Chapter 2 & 3 transition stories (2 panels each)
 * - Automatic 2-3 line in-arena pre-fight banter (`getPreFightBanter`) for all 70 matchups
 */

function buildStory(panels, panelDur = 9.5) {
  let t = 0;
  const chapters = panels.map((p) => {
    const dur = p.dur || panelDur;
    const out = { ...p, start: t, end: t + dur };
    t += dur;
    return out;
  });
  return { duration: t, chapters };
}

export const SINGLE_STORIES = {
  fire_dragon: buildStory([
    {
      bg: 'bg_1',
      visual: 'ORIGIN_PANEL',
      kicker: 'TRANG 1/4 · CỘI NGUỒN XÍCH VIÊM LONG',
      title: 'HỘ PHÁP CỦA LỬA TỔ',
      lines: [
        'Thuở Ngũ Giới còn hòa hợp, Xích Viêm Long là hộ pháp trung thành nhất bên cạnh Long Vương Tiền Nhiệm — kẻ sau này hóa thành Hắc Long Hỗn Mang.',
        'Khi bóng tối xâm chiếm tâm trí chủ nhân, Xích Viêm Long đã rút nanh phản kháng, mang theo nửa Ngọn Lửa Tổ lao xuống Núi Lửa Cổ để giữ lại chút ánh sáng cuối cùng.',
      ],
      accent: '#ff5226',
    },
    {
      bg: 'bg_4',
      visual: 'RIVAL_PANEL',
      rivalId: 'ice_dragon',
      kicker: 'TRANG 2/4 · ĐÊM NHẬT THỰC ĐỎ',
      title: 'MỘT MÌNH MANG TIẾNG PHẢN BỘI',
      lines: [
        'Nhưng ngay đêm Nhật Thực Đỏ, Hắc Long đã dùng chính nửa Lửa Tổ bị đánh cắp phóng hỏa vào cổng Bắc Cực và đánh nứt nền móng Thánh Điện.',
        'Hàn Sương Long căm hận, Lôi Đế quay lưng, Thanh Phong chặn đường, còn sư phụ Nham Thạch lắc đầu thất vọng. Không một ai tin lời thanh minh của Xích Viêm.',
      ],
      accent: '#ff8a42',
    },
    {
      bg: 'bg_1',
      visual: 'NPC_THREAT',
      npcIds: ['c1_hellhound', 'c1_golem', 'c1_cerberus'],
      kicker: 'TRANG 3/4 · CHƯƠNG I: THUNG LŨNG TRO TÀN',
      title: 'DẤU VẾT CỦA LỬA BỊ ĐÁNH CẮP',
      lines: [
        'Men theo mùi khét của Lửa Tổ, Xích Viêm Long bước vào Thung Lũng Tro Tàn — nơi Hắc Lang, Nham Khôi Lỗi bị hắc hóa và con quái ba đầu Cerberus đang canh giữ.',
        'Trong lồng ngực của Cerberus, nửa ngọn lửa thiêng năm xưa vẫn đang đập rực rỡ như một lời chế giễu cay đắng.',
      ],
      accent: '#ffa238',
    },
    {
      bg: 'bg_3',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'],
      kicker: 'TRANG 4/4 · LỜI THỀ RỬA OAN',
      title: 'THIÊU RỤI BA CÕI ĐỂ TÌM SỰ THẬT',
      lines: [
        'Dù phải đối đầu cả ba vùng đất bị nguyền rủa — từ Cerberus, Xà Vương Hydra tới Hắc Long Hỗn Mang — Xích Viêm Long không còn đường lùi.',
        'Hắn tung cánh giữa cơn mưa tàn tro: "Bốn người không tin ta cũng được. Đợi ta xách đầu Hắc Long về, sự thật sẽ tự lên tiếng!"',
      ],
      accent: '#ff4226',
    },
  ], 9.5),

  ice_dragon: buildStory([
    {
      bg: 'bg_2',
      visual: 'ORIGIN_PANEL',
      kicker: 'TRANG 1/4 · CỘI NGUỒN HÀN SƯƠNG LONG',
      title: 'VƯƠNG QUỐC BĂNG HÀ THANH KHIẾT',
      lines: [
        'Suốt ngàn năm, Hàn Sương Long cai quản Bắc Cực bằng trái tim lạnh lẽo nhưng công minh. Dòng sông băng vĩnh cửu nuôi sống hàng vạn sinh linh dưới mái vòm tuyết trắng.',
        'Đứng cạnh ngài là Hộ Vệ Băng Giá — người cận vệ trung thành từng đỡ thay ngài một đòn chí mạng trong cuộc chiến cổ đại.',
      ],
      accent: '#45d4ff',
    },
    {
      bg: 'bg_4',
      visual: 'RIVAL_PANEL',
      rivalId: 'fire_dragon',
      kicker: 'TRANG 2/4 · BI KỊCH ĐÊM NHẬT THỰC',
      title: 'NGHI ÁN LỬA VÀ BĂNG',
      lines: [
        'Đêm Nhật Thực Đỏ, một cột lửa lạ từ phương nam xé toạc cổng băng, mở đường cho độc tố của Xà Vương Hydra tràn thẳng vào dòng sông thiêng.',
        'Nhìn tàn tro còn ấm, Hàn Sương Long tin chắc Xích Viêm là thủ phạm; lại càng phẫn nộ khi Lôi Đế đòi xử tử cả người cận vệ bị nhiễm độc của mình.',
      ],
      accent: '#7ce8ff',
    },
    {
      bg: 'bg_2',
      visual: 'NPC_THREAT',
      npcIds: ['c2_griffin', 'c2_frost_knight', 'c2_hydra'],
      kicker: 'TRANG 3/4 · CƠN GIẬN CỦA BẮC CỰC',
      title: 'LỜI NGUYỀN TRÊN ÁO GIÁP CẬN VỆ',
      lines: [
        'Đau đớn nhất không phải nhìn băng nguyên nứt vỡ, mà là nhìn Hộ Vệ Băng Giá bị xiềng xích của Hydra điều khiển, chĩa mũi giáo run rẩy về phía chủ nhân.',
        'Điểu Yêu Bão Tố cười vang trên tầng mây khi dẫn theo khói độc đổ xuống làm vẩn đục bầu trời băng giá.',
      ],
      accent: '#5ce8d8',
    },
    {
      bg: 'bg_3',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'],
      kicker: 'TRANG 4/4 · SỨ MỆNH THANH TẨY',
      title: 'GIẢI THOÁT BẰNG BĂNG HÀ TẬN THẾ',
      lines: [
        'Hàn Sương Long rời bỏ ngai tuyết, quyết quét sạch Thung Lũng Tro Tàn làm bước đệm để tiến sâu vào Vực Sâu Băng Giá.',
        '"Ta sẽ đánh tan xiềng xích trên người ngươi, chặt bảy cái đầu của Hydra, rồi bắt Hắc Long trả giá cho từng giọt nước mắt của Bắc Cực!"',
      ],
      accent: '#8cf0ff',
    },
  ], 9.5),

  bolt_dragon: buildStory([
    {
      bg: 'bg_5',
      visual: 'ORIGIN_PANEL',
      kicker: 'TRANG 1/4 · CỘI NGUỒN LÔI ĐẾ LONG',
      title: 'QUAN CHẤP PHÁP TRÊN CỬU THIÊN',
      lines: [
        'Từ đỉnh mây cao nhất Ngũ Giới, Lôi Đế Long nắm giữ Thiên Lôi Ấn — thứ luật thép duy nhất giữ cho cả trời đất không bị xé rách bởi khe nứt Hư Không.',
        'Vì quá nghiêm khắc, ngài từng bị Thanh Phong Long quay lưng bỏ đi, và luôn khắc khẩu với tính chậm rãi bảo thủ của Nham Thạch Long.',
      ],
      accent: '#c46bff',
    },
    {
      bg: 'bg_3',
      visual: 'RIVAL_PANEL',
      rivalId: 'wind_dragon',
      kicker: 'TRANG 2/4 · VẾT NỨT HƯ KHÔNG',
      title: 'CUỘC ĐÁNH LÉN TRÊN ĐỈNH TRỜI',
      lines: [
        'Đêm Thánh Ấn vỡ, Ma Pháp Sư Hư Không bất ngờ luồn qua kẽ hở sương mù đánh thẳng vào cung điện Cửu Thiên, cướp đi mảnh Sét Cổ.',
        'Thấy Xích Viêm Long có mặt gần vết nứt, Lôi Đế lập tức nổi lôi đình — coi cả bạn cũ lẫn kẻ trốn tránh như những kẻ làm loạn kỷ cương.',
      ],
      accent: '#a288ff',
    },
    {
      bg: 'bg_3',
      visual: 'NPC_THREAT',
      npcIds: ['c3_void_mage', 'c3_behemoth', 'c3_chaos_dragon'],
      kicker: 'TRANG 3/4 · KẺ GIẬT DÂY TRONG BÓNG TỐI',
      title: 'ĐOẠN TUYỆT NGUỒN CỘI HỖN MANG',
      lines: [
        'Dấu vết tia sét bị đánh cắp dẫn thẳng từ Thung Lũng Tro Tàn lên Đỉnh Thánh Điện — nơi Ma Pháp Sư Hư Không đang dâng mảnh Ấn cho Hắc Long.',
        'Bầu trời Cửu Thiên gầm thét. Một khi Thiên Lôi đã rút kiếm, không một con quái vật nào được phép sống sót bước qua cổng trời.',
      ],
      accent: '#d47aff',
    },
    {
      bg: 'bg_5',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'],
      kicker: 'TRANG 4/4 · PHÁN QUYẾT CUỐI CÙNG',
      title: 'THIÊN LÔI KHÔNG ĐỢI AI',
      lines: [
        'Lôi Đế Long hóa thành tia chớp tím giáng thẳng xuống hạ giới, một mình nhận lấy trách nhiệm hàn gắn vết nứt.',
        '"Dù cả bốn kẻ kia đều chống đối ta, sấm sét vẫn sẽ mở đường máu xuyên thẳng tới ngai vàng của Hắc Long Hỗn Mang!"',
      ],
      accent: '#e2a6ff',
    },
  ], 9.5),

  wind_dragon: buildStory([
    {
      bg: 'bg_4',
      visual: 'ORIGIN_PANEL',
      kicker: 'TRANG 1/4 · CỘI NGUỒN THANH PHONG LONG',
      title: 'ĐÔI CÁNH TỰ DO GIỮA MÂY NGÀN',
      lines: [
        'Sinh ra từ hơi thở đầu tiên của rừng nguyên sinh, Thanh Phong Long ghét bỏ xiềng xích của luật lệ và những cuộc tranh giành vương quyền đẫm máu.',
        'Ngài từng là người đồng môn xuất sắc nhất của Lôi Đế, nhưng đã từ bỏ ghế phó tướng để bay tự do bảo vệ bầu trời trong lành cho vạn vật.',
      ],
      accent: '#46e696',
    },
    {
      bg: 'bg_1',
      visual: 'RIVAL_PANEL',
      rivalId: 'bolt_dragon',
      kicker: 'TRANG 2/4 · BẦU TRỜI NHUỘM ĐEN',
      title: 'GIỮA LỬA ĐỎ VÀ BÃO LÔI',
      lines: [
        'Khi thảm họa nổ ra, tro bụi từ Thung Lũng Tro Tàn cuồn cuộn bay lên làm héo úa tầng mây, trong khi sấm sét của Lôi Đế xé toạc không khí.',
        'Bị cả Hàn Sương nghi kỵ lẫn Xích Viêm gạt sang một bên, Thanh Phong nhận ra: im lặng đứng nhìn không còn là tự do nữa.',
      ],
      accent: '#66f0a8',
    },
    {
      bg: 'bg_2',
      visual: 'NPC_THREAT',
      npcIds: ['c2_griffin', 'c2_frost_knight', 'c2_hydra'],
      kicker: 'TRANG 3/4 · KẺ THÙ CŨ TRỞ LẠI',
      title: 'ĐIỂU YÊU BÃO TỐ PHẢN BỘI',
      lines: [
        'Giữa tầng mây xám xịt, Thanh Phong sững sờ nhận ra kẻ cầm đầu đàn quái gieo rắc khói độc chính là Điểu Yêu Bão Tố — bại tướng cũ từng thề không tái phạm.',
        'Hắn đã bán linh hồn cho Hắc Long chỉ để đổi lấy đôi cánh bão tố nhuốm hắc khí.',
      ],
      accent: '#5ce8d8',
    },
    {
      bg: 'bg_4',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'],
      kicker: 'TRANG 4/4 · CUỒNG PHONG THANH TẨY',
      title: 'TRẢ LẠI MÀU XANH CHO NGŨ GIỚI',
      lines: [
        'Dang rộng đôi cánh ngọc lục bảo, Thanh Phong Long thổi bùng cơn lốc cuồn cuộn lao thẳng vào tâm bão của bóng tối.',
        '"Không cần ngai vàng, không cần luật thép. Ta chỉ cần quét sạch chín con quái vật này để trả lại bầu trời trong xanh cho mọi sinh linh!"',
      ],
      accent: '#8affc4',
    },
  ], 9.5),

  earth_dragon: buildStory([
    {
      bg: 'bg_1',
      visual: 'ORIGIN_PANEL',
      kicker: 'TRANG 1/4 · CỘI NGUỒN NHAM THẠCH LONG',
      title: 'VỊ CỔ THẦN NỀN MÓNG',
      lines: [
        'Trước cả khi có lửa, băng hay sấm sét, Nham Thạch Long đã dùng xương thịt của mình đúc nên nền móng Thánh Điện Ngũ Nguyên.',
        'Ngài tự tay rèn vảy giáp lửa cho học trò Xích Viêm Long, và thổi linh hồn vào những Nham Khôi Lỗi để chúng bảo vệ mặt đất khi ngài chìm vào giấc ngủ sâu.',
      ],
      accent: '#ffb845',
    },
    {
      bg: 'bg_3',
      visual: 'RIVAL_PANEL',
      rivalId: 'fire_dragon',
      kicker: 'TRANG 2/4 · TIẾNG NỨT TRONG LÒNG ĐẤT',
      title: 'SỰ THẤT VỌNG CỦA NGƯỜI THẦY',
      lines: [
        'Tiếng nổ kinh thiên của Đêm Nhật Thực Đỏ đánh thức vị Sơn Thần. Trước mắt ngài, đứa học trò từng được mình nâng niu đang bùng cháy mất kiểm soát.',
        'Lôi Đế thì nóng vội muốn san phẳng tất cả, Hàn Sương lại đòi đóng băng cả mạch đất sống. Không ai nghĩ đến trái tim đang rỉ máu của mặt đất.',
      ],
      accent: '#e0b055',
    },
    {
      bg: 'bg_3',
      visual: 'NPC_THREAT',
      npcIds: ['c1_golem', 'c3_behemoth', 'c3_chaos_dragon'],
      kicker: 'TRANG 3/4 · ĐÀN CON ĐÁ BỊ HẮC HÓA',
      title: 'LỜI THỀ PHẢN BỘI CỦA BEHEMOTH',
      lines: [
        'Nỗi đau lớn nhất ập đến khi Nham Thạch phát hiện Cự Thú Behemoth — người bạn cổ đại từng cùng ngài giữ mạch đất — đã phản bội để theo Hắc Long.',
        'Chính Behemoth đã cấy hắc khí vào những Nham Khôi Lỗi do ngài tạo ra, biến chúng thành con rối vô tri chặn đường ngài.',
      ],
      accent: '#ffae42',
    },
    {
      bg: 'bg_1',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'],
      kicker: 'TRANG 4/4 · BẤT ĐỘNG SƠN GIÁNG THẾ',
      title: 'NGHIỀN NÁT MỌI BÓNG TỐI',
      lines: [
        'Nham Thạch Long giậm mạnh xuống đá tảng làm rung chuyển cả ba vùng đất. Đã đến lúc vị Sơn Thần đứng dậy tự tay dọn dẹp hậu quả.',
        '"Đá có thể nứt, nhưng lời thề của ta không bao giờ gãy. Hôm nay ta sẽ giải thoát đàn con và chôn vùi Hắc Long dưới lòng núi sâu!"',
      ],
      accent: '#ffd480',
    },
  ], 9.5),
};

const VERSUS_CONFLICTS = {
  'FIRE|ICE': [
    {
      bg: 'bg_1',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'NGHI ÁN ĐÊM NHẬT THỰC',
      lines: [
        'Trước thảm họa, lửa của Xích Viêm Long và băng của Hàn Sương Long từng giữ cân bằng nhiệt độ cho toàn cõi Long Giới.',
        'Nhưng một cột lửa lạ thiêu rụi cổng Bắc Cực đêm Nhật Thực đã chặt đứt mọi niềm tin giữa hai người.',
      ],
      accent: '#ff8a5c',
    },
    {
      bg: 'bg_2',
      kicker: 'TRANG 2/3 · MÂU THUẪN BÙNG PHÁT',
      title: 'LỜI THANH MINH BỊ KHƯỚC TỪ',
      lines: [
        'Hàn Sương Long tin chắc Xích Viêm đã mở đường cho Xà Vương Hydra đầu độc sông băng.',
        'Bị dồn ép và hiểu lầm quá lâu, Xích Viêm từ chối quỳ gối xin tha thứ: "Muốn biết sự thật thì đánh bại ta trước!"',
      ],
      accent: '#45d4ff',
    },
    {
      bg: 'bg_4',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'BĂNG HỎA BẤT DUNG',
      lines: [
        'Hơi nước bốc mù mịt khi hai dòng nguyên tố đối nghịch va chạm trên võ đài. Chỉ kẻ đứng vững sau cùng mới có quyền phán xét kẻ còn lại!',
      ],
      accent: '#ff8a5c',
    },
  ],
  'BOLT|FIRE': [
    {
      bg: 'bg_5',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'ĐÔI CÁNH SONG HÀNH CŨ',
      lines: [
        'Xích Viêm Long và Lôi Đế Long từng là đôi chiến hữu bất khả chiến bại, người giữ lửa địa tâm, kẻ giữ sấm cửu thiên.',
      ],
      accent: '#d97aff',
    },
    {
      bg: 'bg_3',
      kicker: 'TRANG 2/3 · RẠN NỨT',
      title: 'KẺ PHẢN ĐỒ TRONG MẮT BẠN CŨ',
      lines: [
        'Khi phong ấn Cửu Thiên sụp đổ, Lôi Đế bắt gặp tàn lửa của Xích Viêm ngay cạnh vết nứt Hư Không và lập tức kết tội bạn cũ.',
        'Đau đớn trước sự mù quáng ấy, Xích Viêm gầm vang sẵn sàng đối đầu cả người anh em năm nào.',
      ],
      accent: '#ff6a42',
    },
    {
      bg: 'bg_1',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'HỎA LÔI PHẦN THIÊN',
      lines: [
        'Lửa địa tâm và sét cửu thiên va vào nhau làm rực sáng cả bầu trời — trận chiến kết thúc tình huynh đệ để tìm ra công lý thật sự!',
      ],
      accent: '#d97aff',
    },
  ],
  'FIRE|WIND': [
    {
      bg: 'bg_4',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'RỪNG THIÊNG VÀ TÀN LỬA',
      lines: [
        'Gió từng giúp Xích Viêm Long thổi bùng ngọn lửa sưởi ấm mùa đông cho các cánh rừng của Thanh Phong Long.',
      ],
      accent: '#66f0a8',
    },
    {
      bg: 'bg_1',
      kicker: 'TRANG 2/3 · XUNG ĐỘT',
      title: 'KHI NGỌN LỬA VƯỢT TẦM KIỂM SOÁT',
      lines: [
        'Trên đường truy đuổi Cerberus, cơn giận của Xích Viêm làm tro nóng tràn sát bìa rừng nguyên sinh.',
        'Thanh Phong Long giăng bão chặn đường: dù là anh hùng hay quái vật, không ai được phép đốt phá quê hương ngài!',
      ],
      accent: '#ff8a42',
    },
    {
      bg: 'bg_4',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'PHONG HỎA LIÊU NGUYÊN',
      lines: [
        'Ngọn gió tự do sẽ dập tắt biển lửa, hay lửa thiêng sẽ thiêu rụi cả cơn cuồng phong? Trận chiến bắt đầu!',
      ],
      accent: '#66f0a8',
    },
  ],
  'EARTH|FIRE': [
    {
      bg: 'bg_1',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'SƯ ĐỒ MỘT THỜI',
      lines: [
        'Nham Thạch Long chính là người thầy đã rèn nên lớp vảy giáp đầu tiên cho Xích Viêm Long từ lõi núi lửa nguyên thủy.',
      ],
      accent: '#ffae42',
    },
    {
      bg: 'bg_3',
      kicker: 'TRANG 2/3 · RẠN NỨT',
      title: 'BÀI HỌC CUỐI CÙNG',
      lines: [
        'Thấy học trò lao đầu vào trả thù bất chấp cả Thánh Điện nứt vỡ, Nham Thạch Long đau lòng buộc phải giơ nắm đấm ngăn cản.',
        'Xích Viêm cúi đầu chào thầy lần cuối: "Nếu không vượt qua thầy, con mãi mãi không đòi lại được danh dự!"',
      ],
      accent: '#ff5226',
    },
    {
      bg: 'bg_1',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'SƯ ĐỒ ĐỐI ĐẦU',
      lines: [
        'Núi đá bất động và ngọn lửa điên cuồng chạm trán trên đấu trường rực đỏ!',
      ],
      accent: '#ffae42',
    },
  ],
  'BOLT|ICE': [
    {
      bg: 'bg_2',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'LUẬT LỆ VÀ TÌNH THÂN',
      lines: [
        'Khi quân đoàn Hư Không tràn vào Bắc Cực, Lôi Đế lập tức ra lệnh thiêu hủy toàn bộ những Hộ Vệ Băng đã bị nguyền rủa để chặn dịch.',
      ],
      accent: '#6ee0ff',
    },
    {
      bg: 'bg_5',
      kicker: 'TRANG 2/3 · XUNG ĐỘT',
      title: 'KHÔNG AI ĐƯỢC ĐỤNG TỚI CẬN VỆ CỦA TA',
      lines: [
        'Hàn Sương Long đứng chắn trước mặt người cận vệ cũ, thề bảo vệ cho tới hơi thở cuối cùng.',
        'Lôi Đế cau mày: "Mềm lòng sẽ chôn vùi cả Ngũ Giới. Tránh ra, hoặc cùng nhận phán quyết!"',
      ],
      accent: '#c46bff',
    },
    {
      bg: 'bg_2',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'HÀN BĂNG GẶP THIÊN LÔI',
      lines: [
        'Tia sét xuyên thấu giáp băng hay pháo đài tuyết khóa chặt sấm sét? Câu trả lời nằm trên võ đài!',
      ],
      accent: '#6ee0ff',
    },
  ],
  'ICE|WIND': [
    {
      bg: 'bg_2',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'HAI BẬC THẦY BẦU TRỜI',
      lines: [
        'Tầng mây cao và vùng băng nguyên vốn nằm sát cạnh nhau, nhưng tính cách tự do của Thanh Phong luôn trái ngược vẻ nghiêm nghị của Hàn Sương.',
      ],
      accent: '#5ce8d8',
    },
    {
      bg: 'bg_4',
      kicker: 'TRANG 2/3 · HIỂU LẦM',
      title: 'LUỒNG KHÓI ĐỘC TỪ PHƯƠNG NAM',
      lines: [
        'Hàn Sương Long trách cơn gió của Thanh Phong đã thổi khói độc từ Thung Lũng Tro Tàn tràn sang Bắc Cực.',
        'Thanh Phong tức giận vì bị vu oan giữa lúc đang liều mạng thanh tẩy tầng mây!',
      ],
      accent: '#45d4ff',
    },
    {
      bg: 'bg_2',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'BÃO TUYẾT CỬU THIÊN',
      lines: [
        'Cuộc chiến tốc độ trên tầng mây buốt giá sẽ định đoạt ai mới là chủ nhân thực sự của bầu trời!',
      ],
      accent: '#5ce8d8',
    },
  ],
  'EARTH|ICE': [
    {
      bg: 'bg_3',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'HAI PHÁO ĐÀI KIÊN CỐ NHẤT',
      lines: [
        'Cả Nham Thạch Long và Hàn Sương Long đều đặt sự an toàn của Long Giới lên hàng đầu — nhưng cách làm lại hoàn toàn trái ngược.',
      ],
      accent: '#8cd8ff',
    },
    {
      bg: 'bg_2',
      kicker: 'TRANG 2/3 · BẤT ĐỒNG',
      title: 'ĐÓNG BĂNG HAY TÁI SINH?',
      lines: [
        'Hàn Sương muốn phong tỏa toàn bộ Thánh Điện trong băng vĩnh cửu để nhốt chặt Hắc Long.',
        'Nham Thạch phản đối gay gắt: "Đóng băng cả mạch đất thì Long Giới lấy gì để sống lại?"',
      ],
      accent: '#ffb845',
    },
    {
      bg: 'bg_3',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'SƠN HÀ ĐỐI BĂNG HÀ',
      lines: [
        'Một trận thư hùng sức mạnh thuần túy — nơi bức tường đầu tiên nứt vỡ sẽ phải cúi đầu nghe theo người kia!',
      ],
      accent: '#8cd8ff',
    },
  ],
  'BOLT|WIND': [
    {
      bg: 'bg_5',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'ĐỒNG MÔN TRÊN CỬU THIÊN',
      lines: [
        'Thanh Phong Long từng được Lôi Đế tin tưởng chọn làm phó tướng kế vị — nhưng ngài đã vứt bỏ ấn tín vì ghét luật thép cứng nhắc.',
      ],
      accent: '#a288ff',
    },
    {
      bg: 'bg_4',
      kicker: 'TRANG 2/3 · GẶP LẠI GIỮA THỜI LOẠN',
      title: 'TRÁCH NHIỆM HAY TỰ DO?',
      lines: [
        'Nay bầu trời chìm trong hắc khí, Lôi Đế mỉa mai: "Đôi cánh tự do của ngươi cứu được ai chưa?"',
        'Thanh Phong mỉm cười lạnh lùng: "Ít ra ta không giam cầm cả thế giới bằng sấm sét!"',
      ],
      accent: '#46e696',
    },
    {
      bg: 'bg_5',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'TRANH ĐOẠT BẦU TRỜI',
      lines: [
        'Hai Chiến Long nhanh nhất Long Giới lao vào nhau nhanh như tia chớp giữa cơn cuồng phong!',
      ],
      accent: '#a288ff',
    },
  ],
  'BOLT|EARTH': [
    {
      bg: 'bg_3',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'LÃO THẦN VÀ KẺ TRẺ TUỔI',
      lines: [
        'Nham Thạch Long luôn coi Lôi Đế là kẻ nóng nảy, chỉ biết dùng uy lực trời giáng mà không nghĩ tới nền móng bên dưới.',
      ],
      accent: '#e0b055',
    },
    {
      bg: 'bg_5',
      kicker: 'TRANG 2/3 · VA CHẠM',
      title: 'CỔNG THÁNH ĐIỆN SỤP ĐỔ',
      lines: [
        'Một trận thiên lôi do Lôi Đế giáng xuống truy kích kẻ thù đã vô tình đánh sập cánh cổng đá mà Nham Thạch mất nghìn năm xây dựng.',
        'Lôi Đế không xin lỗi: "Chậm chạp như núi thì để sấm sét dọn đường!"',
      ],
      accent: '#c46bff',
    },
    {
      bg: 'bg_3',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'THIÊN LÔI CHẤN ĐỊA',
      lines: [
        'Tốc độ tuyệt đối đối đầu sức nặng bất động — ai sẽ làm chủ chiến trường hôm nay?',
      ],
      accent: '#e0b055',
    },
  ],
  'EARTH|WIND': [
    {
      bg: 'bg_4',
      kicker: 'TRANG 1/3 · MỐI QUAN HỆ',
      title: 'RỄ ĐẤT VÀ NGỌN GIÓ',
      lines: [
        'Ngọn gió cần mặt đất để nương tựa, mặt đất cần gió để thở — nhưng giữa cơn đại loạn, lợi ích của hai bên lại va chạm trực diện.',
      ],
      accent: '#78e088',
    },
    {
      bg: 'bg_1',
      kicker: 'TRANG 2/3 · CẢN BƯỚC',
      title: 'CON ĐƯỜNG BỊ PHONG TỎA',
      lines: [
        'Nham Thạch Long dựng tường đá phong tỏa cả thung lũng để bảo vệ những Khôi Lỗi bị thương.',
        'Thanh Phong cần vượt qua ngay để đuổi theo Điểu Yêu Bão Tố: "Đừng cản gió nữa, lão tiền bối!"',
      ],
      accent: '#ffb845',
    },
    {
      bg: 'bg_4',
      kicker: 'TRANG 3/3 · QUYẾT ĐẤU',
      title: 'GIÓ LỐC ĐỐI SƠN THẦN',
      lines: [
        'Gió lốc có xuyên thủng nổi bức tường Thái Sơn? Câu trả lời sắp được viết trên võ đài!',
      ],
      accent: '#78e088',
    },
  ],
};

export const CHAPTER_TRANSITION_STORIES = {
  2: buildStory([
    {
      bg: 'bg_1',
      visual: 'NPC_THREAT',
      npcIds: ['c1_cerberus'],
      kicker: 'VƯỢT QUA CHƯƠNG I · MANH MỐI MỚI',
      title: 'CHIẾC VÒNG CỔ HƯ KHÔNG',
      lines: [
        'Hỏa Khuyển Cerberus gục ngã giữa tro tàn. Trước khi tan biến, chiếc vòng cổ Hư Không quanh cổ nó nứt ra, để lộ luồng khí lạnh giá chỉ thẳng về phía Vực Sâu Băng Giá.',
        'Mọi bí mật của Đêm Nhật Thực Đỏ đều được kết nối với nhau từ một bàn tay duy nhất!',
      ],
      accent: '#ff8a42',
    },
    {
      bg: 'bg_2',
      visual: 'NPC_THREAT',
      npcIds: ['c2_griffin', 'c2_frost_knight', 'c2_hydra'],
      kicker: 'CHƯƠNG II · VỰC SÂU BĂNG GIÁ & SẤM SÉT',
      title: 'NHỮNG KẺ CANH GIỮ MỚI',
      lines: [
        'Phía trước là tầng mây ngập bão của Điểu Yêu, mũi giáo đầy bi thương của Hộ Vệ Băng Giá và bảy cái đầu đầy độc tố của Xà Vương Hydra.',
        'Đừng chùn bước — chỉ khi thanh tẩy được vùng đất này, đường lên Đỉnh Thánh Điện mới mở ra!',
      ],
      accent: '#45d4ff',
    },
  ], 8.5),

  3: buildStory([
    {
      bg: 'bg_2',
      visual: 'NPC_THREAT',
      npcIds: ['c2_hydra'],
      kicker: 'VƯỢT QUA CHƯƠNG II · LỜI THÚ NHẬN',
      title: 'BÀN TAY SAU BỨC MÀN',
      lines: [
        'Khi cái đầu thứ bảy của Hydra rơi xuống, nó bật cười yếu ớt: "Ta chỉ là con tốt... Ma Pháp Sư Hư Không và Hắc Long mới là kẻ biến cả Ngũ Giới thành bàn cờ!"',
        'Một cột ánh sáng tím xuyên thủng màn sương, mở ra bậc thang dẫn lên Đỉnh Thánh Điện Ngũ Nguyên.',
      ],
      accent: '#5ce8d8',
    },
    {
      bg: 'bg_3',
      visual: 'BOSS_PREVIEW',
      npcIds: ['c3_void_mage', 'c3_behemoth', 'c3_chaos_dragon'],
      kicker: 'CHƯƠNG III · TRẬN CHIẾN CUỐI CÙNG',
      title: 'ĐỈNH THÁNH ĐIỆN NGŨ NGUYÊN',
      lines: [
        'Đứng chờ trên đỉnh cao là Ma Pháp Sư Hư Không, Cự Thú Behemoth và kẻ đầu sỏ của mọi bi kịch — Hắc Long Hỗn Mang.',
        'Đây là hồi kết cho cả Long Giới. Giương cánh lên và kết thúc cơn ác mộng ngay hôm nay!',
      ],
      accent: '#d47aff',
    },
  ], 8.5),
};

// Keys are sorted alphabetically: `${idA}|${idB}` -> [{ s: idOfSpeaker, t: text }, ...] (2-3 lines)
const PVP_BANTER = {
  'fire_dragon|ice_dragon': [
    { s: 'ice_dragon', t: 'Xích Viêm! Lửa của ngươi chính là thứ thiêu rụi cổng Bắc Cực đêm đó!' },
    { s: 'fire_dragon', t: 'Đó là Lửa Tổ bị đánh cắp, không phải ta! Muốn biết sự thật thì đánh thắng ta trước đi!' },
    { s: 'ice_dragon', t: 'Đừng bao biện. Để băng hàn của ta khóa chặt ngọn lửa kiêu ngạo đó!' },
  ],
  'bolt_dragon|fire_dragon': [
    { s: 'bolt_dragon', t: 'Người anh em cũ, sao ngươi lại đứng về phía kẻ phá phong ấn?' },
    { s: 'fire_dragon', t: 'Mắt ngươi bị sấm sét che mờ rồi, Lôi Đế! Hắc Long mới là kẻ phản bội!' },
    { s: 'bolt_dragon', t: 'Vậy để thiên lôi kiểm chứng lời nói của ngươi ngay tại đây!' },
  ],
  'fire_dragon|wind_dragon': [
    { s: 'wind_dragon', t: 'Dừng lại, Xích Viêm! Tro tàn của ngươi đang lan tới rừng thiêng của ta!' },
    { s: 'fire_dragon', t: 'Tránh đường đi, Thanh Phong! Ta không rảnh đấu với ngươi khi Cerberus còn ngoài kia!' },
    { s: 'wind_dragon', t: 'Thế thì cơn lốc này sẽ buộc ngươi phải dừng bước!' },
  ],
  'earth_dragon|fire_dragon': [
    { s: 'earth_dragon', t: 'Ta từng rèn giáp lửa cho ngươi, không ngờ ngươi lại để lửa nuốt lý trí.' },
    { s: 'fire_dragon', t: 'Sư phụ, nếu không dùng lửa điên cuồng, sao con đòi lại được thứ đã mất?' },
    { s: 'earth_dragon', t: 'Vượt qua nắm đấm của thầy trước rồi hẵng nói chuyện với Hắc Long!' },
  ],
  'bolt_dragon|ice_dragon': [
    { s: 'bolt_dragon', t: 'Cận vệ của ngươi đã nhiễm Hư Không. Giao hắn cho ta thanh trừng!' },
    { s: 'ice_dragon', t: 'Hắn đã bảo vệ ta suốt ngàn năm. Ta thà vỡ tan còn hơn bỏ rơi hắn!' },
    { s: 'bolt_dragon', t: 'Mềm lòng sẽ hại cả Ngũ Giới. Lôi Đế không thể nhân nhượng!' },
  ],
  'ice_dragon|wind_dragon': [
    { s: 'ice_dragon', t: 'Gió của ngươi thổi khói độc tràn sang băng nguyên. Ngươi cố ý sao?' },
    { s: 'wind_dragon', t: 'Ta chỉ đang cứu bầu trời! Băng hà của ngươi lạnh đến mức ngạt thở rồi đấy!' },
    { s: 'ice_dragon', t: 'Nói nhiều vô ích. Xem gió cắt được băng vĩnh cửu không!' },
  ],
  'earth_dragon|ice_dragon': [
    { s: 'ice_dragon', t: 'Đóng băng cả Thánh Điện là cách duy nhất nhốt Hắc Long lại!' },
    { s: 'earth_dragon', t: 'Đóng băng thì lấy gì mà tái sinh? Long Giới cần mạch đất sống, không phải mồ băng!' },
    { s: 'ice_dragon', t: 'Vậy để xem bức tường đá của ngươi chịu được bao nhiêu đợt tuyết!' },
  ],
  'bolt_dragon|wind_dragon': [
    { s: 'bolt_dragon', t: 'Ngày xưa ngươi bỏ trốn khỏi Cửu Thiên. Giờ lại dám cản đường ta?' },
    { s: 'wind_dragon', t: 'Ta không muốn làm con rối giữ luật cho ngươi thôi, Lôi Đế!' },
    { s: 'bolt_dragon', t: 'Khẩu khí khá lắm. Cho ta xem đôi cánh tự do của ngươi nhanh tới đâu!' },
  ],
  'bolt_dragon|earth_dragon': [
    { s: 'earth_dragon', t: 'Sét của ngươi đánh nứt cả nền móng Thánh Điện rồi, đồ nóng nảy!' },
    { s: 'bolt_dragon', t: 'Chậm chạp như núi thì bao giờ mới tóm được Ma Pháp Sư Hư Không?' },
    { s: 'earth_dragon', t: 'Sét đánh bao nhiêu lần cũng chẳng dời nổi một tấc Thái Sơn!' },
  ],
  'earth_dragon|wind_dragon': [
    { s: 'wind_dragon', t: 'Ta cần qua thung lũng để chặn Điểu Yêu. Sao ngươi dựng tường chặn đường?' },
    { s: 'earth_dragon', t: 'Gió lớn sẽ đánh sập lũ Khôi Lỗi đang trọng thương của ta!' },
    { s: 'wind_dragon', t: 'Đừng trách ta vô lễ, lão tiền bối — gió không dừng lại trước đá đâu!' },
  ],
};

// Default banter for each of the 9 NPCs
const NPC_BANTER_DEFAULT = {
  c1_hellhound: [
    { s: 'npc', t: 'Gừ... Mùi Long Tộc! Đứng lại ngay trước cửa Thung Lũng Tro Tàn!' },
    { s: 'hero', t: 'Tránh ra, con chó săn của bóng tối. Ta cần gặp Cerberus!' },
    { s: 'npc', t: 'Chủ nhân lệnh cho ta xé xác mọi kẻ bước qua ranh giới này!' },
  ],
  c1_golem: [
    { s: 'npc', t: 'RẦM... Lệnh bảo vệ... Kẻ xâm nhập... phải bị nghiền nát...' },
    { s: 'hero', t: 'Lõi đá của ngươi bị hắc khí ăn mòn mất rồi! Ta sẽ giải thoát cho ngươi!' },
    { s: 'npc', t: 'Cấm qua... Nham Quyền khai mở!' },
  ],
  c1_cerberus: [
    { s: 'npc', t: 'Ba cái đầu này đã ngửi thấy mùi sợ hãi của ngươi từ xa rồi, Chiến Long!' },
    { s: 'hero', t: 'Chiếc vòng cổ Hư Không trên cổ ngươi... Hắc Long sai ngươi canh giữ mảnh Ấn phải không?' },
    { s: 'npc', t: 'Đánh thắng ngọn lửa địa ngục của ta trước rồi hãy mơ hỏi tiếp!' },
  ],
  c2_griffin: [
    { s: 'npc', t: 'Bầu trời Vực Sâu giờ là lãnh địa của ta! Ngươi dám bay vào đây sao?' },
    { s: 'hero', t: 'Chính ngươi mang khói độc làm ô nhiễm tầng mây. Hôm nay ta cắt cánh ngươi!' },
    { s: 'npc', t: 'Thử đỡ xem lưỡi gió bão này xé rách vảy ngươi thế nào!' },
  ],
  c2_frost_knight: [
    { s: 'npc', t: 'Ta là thanh kiếm của Vực Sâu Băng Giá. Không ai được đi xa hơn!' },
    { s: 'hero', t: 'Ánh mắt ngươi vẫn còn tia tỉnh táo. Sao lại quỳ gối trước Hydra?' },
    { s: 'npc', t: 'Lời nguyền đã khắc vào giáp sắt... hãy chứng minh sức mạnh của ngươi đi!' },
  ],
  c2_hydra: [
    { s: 'npc', t: 'Khà khà... Một con rồng tự tìm đường chết ngay trong ao độc của ta!' },
    { s: 'hero', t: 'Bảy cái đầu dơ bẩn đã đầu độc sông băng. Hôm nay ta chặt hết không sót cái nào!' },
    { s: 'npc', t: 'Chặt một đầu, hai đầu khác sẽ mọc lên nuốt chửng ngươi!' },
  ],
  c3_void_mage: [
    { s: 'npc', t: 'Thật thú vị khi ngươi lết được tới tận Đỉnh Thánh Điện này.' },
    { s: 'hero', t: 'Kẻ mở vết nứt Hư Không! Trả mảnh Thánh Ấn lại đây!' },
    { s: 'npc', t: 'Ta chỉ mở cửa thôi... Còn cơn ác mộng thật sự đang đợi sau lưng ta!' },
  ],
  c3_behemoth: [
    { s: 'npc', t: 'GÀO! Kẻ nhỏ bé dám thách thức cự thú cổ đại nhất lòng đất sao?!' },
    { s: 'hero', t: 'Chính ngươi hắc hóa cả Thánh Điện. Đứng vững mà đón đòn đi!' },
    { s: 'npc', t: 'Mặt đất sẽ vỡ vụn dưới mỗi bước chân của ta!' },
  ],
  c3_chaos_dragon: [
    { s: 'npc', t: 'Cuối cùng cũng có kẻ đủ tư cách bước lên đỉnh Thánh Điện gặp ta.' },
    { s: 'hero', t: 'Mọi bi kịch của Ngũ Giới đều bắt nguồn từ ngươi, Hắc Long! Hôm nay kết thúc!' },
    { s: 'npc', t: 'Bóng tối mới là trật tự vĩnh cửu. Hãy quỳ xuống hoặc tan thành tro!' },
  ],
};

// Special personal-grudge lines for specific Hero vs NPC matchups
const NPC_BANTER_SPECIAL = {
  'fire_dragon|c1_cerberus': [
    { s: 'npc', t: 'Cảm nhận được không, Xích Viêm? Ngọn lửa trong tim ta chính là của ngươi đấy!' },
    { s: 'hero', t: 'Đồ súc sinh! Dám nuốt Lửa Tổ của ta để làm tay sai cho Hắc Long!' },
    { s: 'npc', t: 'Giỏi thì tự tay moi nó ra khỏi lồng ngực ba đầu này đi!' },
  ],
  'earth_dragon|c1_golem': [
    { s: 'hero', t: 'Đứa con đá của ta... Ai đã cấy hắc khí vào ngực con vậy?' },
    { s: 'npc', t: 'Chủ... nhân? Không... mệnh lệnh... nghiền nát...' },
    { s: 'hero', t: 'Thầy xin lỗi. Để ta đập vỡ lõi độc rồi rèn lại con!' },
  ],
  'wind_dragon|c2_griffin': [
    { s: 'npc', t: 'Nhớ ta không, Thanh Phong? Lần trước ngươi thắng, lần này bầu trời là của ta!' },
    { s: 'hero', t: 'Thua trận rồi lại bán linh hồn cho bóng tối? Đáng khinh thật!' },
    { s: 'npc', t: 'Đừng nói đạo lý! Xem bão tố của ta thổi bay ngươi thế nào!' },
  ],
  'ice_dragon|c2_frost_knight': [
    { s: 'hero', t: 'Dừng kiếm lại! Ngươi là cận vệ của ta mà, mau tỉnh lại đi!' },
    { s: 'npc', t: 'Điện hạ... chạy đi... tay tôi không tự dừng lại được...' },
    { s: 'hero', t: 'Ta sẽ không bỏ rơi ngươi! Đánh tan giáp băng này là ngươi sẽ tự do!' },
  ],
  'ice_dragon|c2_hydra': [
    { s: 'hero', t: 'Chính ngươi đầu độc dòng sông quê hương ta! Hôm nay phải trả giá!' },
    { s: 'npc', t: 'Vương quốc băng của ngươi giờ chỉ là cái xác lạnh ngắt thôi, Hàn Sương!' },
    { s: 'hero', t: 'Im đi! Băng Hà Tận Thế sẽ chôn sống cả bảy cái đầu của ngươi!' },
  ],
  'bolt_dragon|c3_void_mage': [
    { s: 'hero', t: 'Quả nhiên là ngươi! Tên chuột nhắt đánh lén cung điện Cửu Thiên!' },
    { s: 'npc', t: 'Đánh lén? Ta gọi đó là chiến thuật. Mảnh Sét Cổ của ngươi dùng rất sướng tay!' },
    { s: 'hero', t: 'Ngươi sẽ nếm mùi thiên lôi ngay bây giờ!' },
  ],
  'earth_dragon|c3_behemoth': [
    { s: 'hero', t: 'Behemoth! Sao ngươi lại hắc hóa mạch đất mà cả hai ta từng thề bảo vệ?' },
    { s: 'npc', t: 'Lời thề mục nát rồi, Nham Thạch! Chỉ kẻ mạnh nhất mới làm chủ mặt đất!' },
    { s: 'hero', t: 'Vậy để Sơn Thần dạy cho ngươi thế nào là bất động!' },
  ],
  'fire_dragon|c3_chaos_dragon': [
    { s: 'npc', t: 'Phản bội ta rồi lại mang tiếng oan với cả bốn người bạn cũ, vui chứ Xích Viêm?' },
    { s: 'hero', t: 'Ta rời bỏ ngươi vì ngươi hủy diệt tất cả! Hôm nay trả Lửa Tổ và sự thật lại đây!' },
    { s: 'npc', t: 'Kẻ thua cuộc không có quyền nói sự thật. Chết đi!' },
  ],
};

export function getSingleDragonStory(dragon) {
  return SINGLE_STORIES[dragon.id] || SINGLE_STORIES.fire_dragon;
}

export function getVersusStory(d1, d2) {
  if (d1.id === d2.id) {
    return buildStory([
      {
        bg: 'bg_5',
        visual: 'VERSUS_CLASH',
        kicker: `TRANG 1/2 · ${d1.name.toUpperCase()} VS BẢN THỂ PHẢN CHIẾU`,
        title: 'THỬ THÁCH GƯƠNG SOI',
        lines: [
          `Vết nứt Hư Không tách đôi ánh sáng, tạo ra một bản thể phản chiếu mang toàn bộ ký ức, nỗi sợ và tuyệt kỹ của ${d1.name}.`,
        ],
        accent: d1.eyeColor || '#ffd98e',
      },
      {
        bg: 'bg_3',
        visual: 'VERSUS_CLASH',
        kicker: 'TRANG 2/2 · CHÂN LONG DUY NHẤT',
        title: 'VƯỢT QUA CHÍNH MÌNH',
        lines: [
          'Chỉ một trong hai được phép bước tiếp gánh vác Thánh Ấn Ngũ Nguyên. Đã đến lúc đối diện với bóng tối trong chính tim mình!',
        ],
        accent: d1.eyeColor || '#ffd98e',
      },
    ], 8.5);
  }

  const pairKey = [d1.element, d2.element].sort().join('|');
  const rawPanels = VERSUS_CONFLICTS[pairKey];
  if (rawPanels) {
    return buildStory(rawPanels.map((p) => ({ ...p, visual: 'VERSUS_CLASH' })), 8.5);
  }

  return buildStory([
    {
      bg: 'bg_1',
      visual: 'VERSUS_CLASH',
      kicker: `ĐỐI ĐẦU NGŨ NGUYÊN · ${d1.name.toUpperCase()} VS ${d2.name.toUpperCase()}`,
      title: 'NGŨ NGUYÊN QUYẾT ĐẤU',
      lines: [
        `${d1.name} và ${d2.name} bước lên Võ Đài Bóng Tối tranh đoạt mảnh Thánh Ấn Ngũ Nguyên.`,
        'Hai Long Chủ giơ cao đôi tay — trận tử chiến định ngôi Đệ Nhất Long Vương chính thức bắt đầu!',
      ],
      accent: '#ffd98e',
    },
  ], 9.0);
}

/**
 * Returns 2-3 automatic pre-fight dialogue lines for ANY matchup (Hero vs Hero, Mirror, or Hero vs NPC).
 * Each line has shape: { side: 'p1' | 'p2', speaker: string, text: string }
 */
export function getPreFightBanter(d1, d2) {
  if (d2 && d2.isNpc) {
    const special = NPC_BANTER_SPECIAL[`${d1.id}|${d2.id}`];
    const raw = special || NPC_BANTER_DEFAULT[d2.id] || [
      { s: 'npc', t: `Kẻ nào dám cản đường ${d2.name}?` },
      { s: 'hero', t: 'Ta đến để đòi lại Thánh Ấn Ngũ Nguyên!' },
    ];
    return {
      lines: raw.map((item) => {
        const isHero = item.s === 'hero';
        return {
          side: isHero ? 'p1' : 'p2',
          speaker: isHero ? d1.name : d2.name,
          text: item.t,
        };
      }),
    };
  }

  if (d1.id === d2.id) {
    return {
      lines: [
        { side: 'p2', speaker: `${d2.name} (Phản Chiếu)`, text: 'Ta biết từng chiêu thức, từng nỗi sợ trong tim ngươi!' },
        { side: 'p1', speaker: d1.name, text: 'Nhưng ngươi không có ý chí của ta. Biến khỏi đây đi!' },
        { side: 'p2', speaker: `${d2.name} (Phản Chiếu)`, text: 'Chứng minh bằng nắm đấm đi xem ai là bản gốc!' },
      ],
    };
  }

  const key = [d1.id, d2.id].sort().join('|');
  const raw = PVP_BANTER[key] || [
    { s: d1.id, t: 'Hôm nay chỉ một trong hai ta được bước tiếp!' },
    { s: d2.id, t: 'Đúng ý ta. Lên đi!' },
  ];
  return {
    lines: raw.map((item) => {
      const isP1 = item.s === d1.id;
      return {
        side: isP1 ? 'p1' : 'p2',
        speaker: isP1 ? d1.name : d2.name,
        text: item.t,
      };
    }),
  };
}

export const ENDING_STORIES = {
  fire_dragon: buildStory([
    {
      bg: 'bg_3',
      visual: 'NPC_THREAT',
      npcIds: ['c3_chaos_dragon'],
      kicker: 'HỒI KẾT 1/2 · SỰ THẬT PHƠI BÀY',
      title: 'LỬA TỔ TRỞ VỀ NGUỒN CỘI',
      lines: [
        'Hắc Long Hỗn Mang đổ gục giữa tiếng sấm lặng dần trên Đỉnh Thánh Điện. Nửa Ngọn Lửa Tổ bị đánh cắp bay trở về lồng ngực Xích Viêm Long, soi sáng rõ dấu ấn của kẻ chủ mưu thực sự.',
        'Đứng trước bốn vị Long Chủ từng quay lưng, Xích Viêm không nói một lời trách móc — chỉ lặng lẽ đặt mảnh Thánh Ấn Hỏa Nguyên xuống bệ đá giữa trời.',
      ],
      accent: '#ff5226',
    },
    {
      bg: 'bg_1',
      visual: 'ORIGIN_PANEL',
      kicker: 'HỒI KẾT 2/2 · ĐỆ NHẤT LONG VƯƠNG',
      title: 'ÁNH SÁNG TỪ TRO TÀN',
      lines: [
        'Nham Thạch Long bước tới đặt tay lên vai người học trò năm nào, còn Hàn Sương Long khẽ cúi đầu xin lỗi. Oán hận Đêm Nhật Thực Đỏ tan biến như khói chiều.',
        'Từ đó, ngọn lửa của Xích Viêm Long không còn là lửa hận thù — mà là ngọn hải đăng canh giữ hòa bình cho toàn cõi Ngũ Giới!',
      ],
      accent: '#ffa238',
    },
  ], 9.0),

  ice_dragon: buildStory([
    {
      bg: 'bg_2',
      visual: 'NPC_THREAT',
      npcIds: ['c2_frost_knight'],
      kicker: 'HỒI KẾT 1/2 · LỜI NGUYỀN TAN VỠ',
      title: 'TRỞ VỀ TRONG SƯƠNG SỚM',
      lines: [
        'Khi Hắc Long gục ngã, mọi xiềng xích Hư Không đồng loạt vỡ tan. Trên Vực Sâu Băng Giá, Hộ Vệ Băng Giá mở mắt tỉnh lại sau cơn ác mộng dài và quỳ xuống trước Hàn Sương Long.',
        'Dòng sông băng Bắc Cực dần chuyển lại sắc xanh trong vắt, gột sạch mọi vết độc mà Xà Vương Hydra từng gieo rắc.',
      ],
      accent: '#45d4ff',
    },
    {
      bg: 'bg_4',
      visual: 'ORIGIN_PANEL',
      kicker: 'HỒI KẾT 2/2 · ĐỆ NHẤT LONG VƯƠNG',
      title: 'BĂNG HÀ BẤT DIỆT',
      lines: [
        'Trái tim lạnh giá của Hàn Sương Long cuối cùng cũng mỉm cười khi Xích Viêm và Lôi Đế cùng nâng mảnh Thánh Ấn tái lập cân bằng.',
        'Dưới bầu trời tuyết trắng thanh khiết, lời thề bảo vệ người thân của ngài trở thành truyền thuyết bất tử của Long Giới!',
      ],
      accent: '#8cf0ff',
    },
  ], 9.0),

  bolt_dragon: buildStory([
    {
      bg: 'bg_5',
      visual: 'NPC_THREAT',
      npcIds: ['c3_void_mage'],
      kicker: 'HỒI KẾT 1/2 · PHONG ẤN KHÉP LẠI',
      title: 'THIÊN LÔI TRỞ LẠI CỬU THIÊN',
      lines: [
        'Mảnh Sét Cổ rời tay Ma Pháp Sư Hư Không, bay thẳng về ấn triện của Lôi Đế Long. Một tia thiên lôi trắng rực khâu liền vết nứt cuối cùng trên bầu trời Thánh Điện.',
        'Mây đen tan biến, trả lại sự tĩnh lặng nghìn năm cho cả ba vùng đất từng chìm trong bão tố.',
      ],
      accent: '#c46bff',
    },
    {
      bg: 'bg_3',
      visual: 'ORIGIN_PANEL',
      kicker: 'HỒI KẾT 2/2 · ĐỆ NHẤT LONG VƯƠNG',
      title: 'LUẬT THÉP VÀ LÒNG TIN',
      lines: [
        'Lần đầu tiên sau nhiều thế kỷ, Lôi Đế Long chủ động hạ mình mời Thanh Phong Long quay về Cửu Thiên — không phải làm phó tướng, mà làm bằng hữu ngang hàng.',
        'Sấm sét giờ không còn để trừng phạt trong giận dữ, mà để che chở cho kỷ nguyên mới của Ngũ Nguyên!',
      ],
      accent: '#e2a6ff',
    },
  ], 9.0),

  wind_dragon: buildStory([
    {
      bg: 'bg_4',
      visual: 'NPC_THREAT',
      npcIds: ['c2_griffin'],
      kicker: 'HỒI KẾT 1/2 · KHÓI ĐỘC TAN BIẾN',
      title: 'BẦU TRỜI XANH TRỞ LẠI',
      lines: [
        'Hắc Long Hỗn Mang tan thành bụi tối, cơn gió xuân đầu tiên sau nhiều thập kỷ ùa về quét sạch lớp khói độc phủ kín Thung Lũng Tro Tàn và rừng nguyên sinh.',
        'Đôi cánh Điểu Yêu Bão Tố không còn hắc khí — bầu trời cuối cùng cũng thuộc về ánh sáng ban sơ.',
      ],
      accent: '#46e696',
    },
    {
      bg: 'bg_2',
      visual: 'ORIGIN_PANEL',
      kicker: 'HỒI KẾT 2/2 · ĐỆ NHẤT LONG VƯƠNG',
      title: 'NGỌN GIÓ TỰ DO',
      lines: [
        'Từ chối ngai vàng tối cao trên Thánh Điện, Thanh Phong Long mỉm cười trao lại quyền cai quản cho cả năm bộ tộc cùng đồng lòng giữ gìn.',
        'Ngài lại sải cánh bay vút vào mây ngàn, mang theo tiếng cười tự do vọng khắp Ngũ Giới!',
      ],
      accent: '#8affc4',
    },
  ], 9.0),

  earth_dragon: buildStory([
    {
      bg: 'bg_1',
      visual: 'NPC_THREAT',
      npcIds: ['c1_golem'],
      kicker: 'HỒI KẾT 1/2 · MẠCH ĐẤT HỒI SINH',
      title: 'NHỮNG ĐỨA CON ĐÁ THỨC TỈNH',
      lines: [
        'Khi Hắc Long và Behemoth đều bị phong ấn dưới tầng đá sâu nhất, hắc khí ăn mòn ngực các Nham Khôi Lỗi lặng lẽ tan biến.',
        'Từng Khôi Lỗi chậm rãi quỳ xuống quanh Nham Thạch Long, chờ đôi bàn tay ấm áp của người thầy rèn lại mạch sống cho lòng đất.',
      ],
      accent: '#ffb845',
    },
    {
      bg: 'bg_3',
      visual: 'ORIGIN_PANEL',
      kicker: 'HỒI KẾT 2/2 · ĐỆ NHẤT LONG VƯƠNG',
      title: 'BẤT ĐỘNG SƠN VĨNH HẰNG',
      lines: [
        'Dưới bóng dáng vững chãi của Thánh Điện mới xây lại, cả năm Chiến Long cùng khắc lời thề hòa hợp lên cột đá trung tâm.',
        'Nham Thạch Long khẽ nhắm mắt trở về giấc ngủ thanh thản — biết rằng mặt đất này đã thật sự an bình.',
      ],
      accent: '#ffd480',
    },
  ], 9.0),
};

export function getEndingStory(dragon) {
  return ENDING_STORIES[dragon.id] || ENDING_STORIES.fire_dragon;
}
