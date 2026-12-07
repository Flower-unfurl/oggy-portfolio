import type { PaintingKey } from './paintings'

export interface OracleLocaleCopy {
  title: string
  artNote: string
  lifeReflection: string
  epigram: string
}

export interface OracleCard {
  id: PaintingKey
  numeral: string
  year: string
  vi: OracleLocaleCopy
  en: OracleLocaleCopy
}

/**
 * 4 khung tranh cho Phòng Chiêm Nghiệm (Gallery Oracle Mini-Game),
 * sử dụng đúng 4 bức tranh hiện có trong public/paintings/.
 */
export const ORACLE_CARDS: readonly OracleCard[] = [
  {
    id: 'white-peacock',
    numeral: 'I',
    year: 'Contemporary',
    vi: {
      title: 'Công trắng bên bàn tĩnh vật',
      artNote: 'Giữa hoa hồng thắm, nhung đỏ và chiếc đầu lâu vanitas nhắc về thời gian hữu hạn, chú công trắng vẫn đứng thẳng kiêu hãnh bằng sắc trắng tinh khiết.',
      lifeReflection: 'Mọi thành quả rồi cũng đổi thay theo năm tháng, nhưng chính nhận thức về sự hữu hạn khiến ta dám nở rộ trọn vẹn và sống hết lòng với từng công việc mình chạm tới.',
      epigram: 'Dẫu biết sẽ úa tàn, hoa vẫn nở chẳng ngại ngần.',
    },
    en: {
      title: 'White Peacock & Vanitas',
      artNote: 'Beside crimson velvet, roses, and a vanitas skull reminding us of fleeting time, the white peacock stands upright in luminous stillness.',
      lifeReflection: 'Every creation eventually passes, yet accepting impermanence is precisely what frees us to bloom fearlessly and pour our finest craft into the present.',
      epigram: 'Doomed to wither, they bloomed fearlessly.',
    },
  },
  {
    id: 'weenix',
    numeral: 'II',
    year: 'c. 1690',
    vi: {
      title: 'Tĩnh vật với chim công và thiên nga',
      artNote: 'Jan Weenix đặt ánh sáng rực rỡ của bộ lông công cạnh vẻ trắng trầm tĩnh của thiên nga trong bố cục chiaroscuro đậm chất Hà Lan thế kỷ XVII.',
      lifeReflection: 'Đời người cần cả hai nửa: sự bền bỉ thầm lặng như thiên nga dưới mặt nước để tích lũy nội lực, và bản lĩnh như chim công khi thời khắc bước ra ánh sáng gõ cửa.',
      epigram: 'Lặng lẽ vun gốc sâu, tự tin xoè tán rộng.',
    },
    en: {
      title: 'Still Life with Peacock and Swan',
      artNote: 'Jan Weenix balances radiant peacock plumage against the pale serenity of a swan inside rich seventeenth-century Dutch chiaroscuro.',
      lifeReflection: 'A meaningful life honors two rhythms: quiet endurance beneath the water while building depth, and generous courage when the moment calls you into the light.',
      epigram: 'Build in quietness; step forward without apology.',
    },
  },
  {
    id: 'savrasov',
    numeral: 'III',
    year: '1870s',
    vi: {
      title: 'Phong cảnh trước cơn giông',
      artNote: 'Alexei Savrasov dành hơn nửa khung tranh cho tầng mây xám cuộn trào, chỉ chừa một vệt nắng ấm mong manh chạm xuống thảm cỏ phía chân trời.',
      lifeReflection: 'Những giai đoạn áp lực nhất — dù là sự cố hệ thống lúc nửa đêm hay bước ngoặt đời người — luôn mang theo khoảng sáng dẫn đường nếu ta đủ bình tĩnh quan sát.',
      epigram: 'Giữa bầu trời giông, vẫn có một vệt nắng giữ hướng đi.',
    },
    en: {
      title: 'Landscape Before the Storm',
      artNote: 'Alexei Savrasov devotes more than half the canvas to gathering storm clouds, leaving a single warm shaft of sunlight resting gently on the meadow.',
      lifeReflection: 'The heaviest storms — whether a midnight production incident or a turning point in life — always carry a quiet band of clarity for those who stay calm enough to notice.',
      epigram: 'Even under heavy clouds, one clear beam marks the path.',
    },
  },
  {
    id: 'swan-hands',
    numeral: 'IV',
    year: 'Contemporary',
    vi: {
      title: 'Đôi tay giữa bầy thiên nga',
      artNote: 'Những đôi cánh trắng khép mở vây quanh đôi bàn tay vươn lên trong ánh sáng dịu, gợi cảm giác nâng đỡ giữa tự do và gắn kết.',
      lifeReflection: 'Không ai đi đường dài một mình. Giá trị đẹp nhất của tri thức và kỹ thuật là khi đôi tay ta tạo ra thứ nâng đỡ đồng đội và chia sẻ lại cho cộng đồng.',
      epigram: 'Đi thật xa bằng nội lực, và đi thật bền bằng sự sẻ chia.',
    },
    en: {
      title: 'Hands Among White Swans',
      artNote: 'White wings fold and lift around reaching hands bathed in soft light, evoking grace born from both solitude and belonging.',
      lifeReflection: 'No meaningful journey is walked alone. Craft reaches its highest beauty when our hands build reliability for teammates and give freely back to the community.',
      epigram: 'Go far through discipline; endure through generosity.',
    },
  },
]
