
import { VoicePreset, Accent, Gender, Emotion, ContentType } from './types';

export const VOICE_PRESETS: VoicePreset[] = [
  // --- GIỌNG NAM (MALE) ---
  {
    id: 'charon',
    name: 'Charon (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Trầm mặc, uy nghi. Lý tưởng cho trailer sử thi.',
    voiceName: 'Charon'
  },
  {
    id: 'fenrir',
    name: 'Fenrir (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Chuyên nghiệp, đanh thép. Tiêu chuẩn TVC.',
    voiceName: 'Fenrir'
  },
  {
    id: 'zephyr',
    name: 'Zephyr (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Phong trần, mộc mạc. Gần gũi cho Podcast.',
    voiceName: 'Zephyr'
  },
  {
    id: 'orpheus',
    name: 'Orpheus (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Cổ điển, điềm tĩnh. Thích hợp tự sự dài.',
    voiceName: 'Orpheus'
  },
  {
    id: 'zubenelgenubi',
    name: 'Zubenelgenubi (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Bình dân, tự nhiên. Giọng đời thường.',
    voiceName: 'Zubenelgenubi'
  },
  {
    id: 'sadaltager',
    name: 'Sadaltager (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Uyên bác, trí tuệ. Vai chuyên gia.',
    voiceName: 'Sadaltager'
  },
  {
    id: 'sulafat',
    name: 'Sulafat (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Ấm áp, truyền cảm. Tâm tình ngọt ngào.',
    voiceName: 'Sulafat'
  },
  {
    id: 'algenib',
    name: 'Algenib (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Trầm khàn, tông thấp. Rất điện ảnh.',
    voiceName: 'Algenib'
  },
  {
    id: 'rasalgethi',
    name: 'Rasalgethi (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Rõ ràng, mạch lạc. Tông trung bình.',
    voiceName: 'Rasalgethi'
  },
  {
    id: 'alnilam',
    name: 'Alnilam (NAM)',
    gender: Gender.MALE,
    accent: Accent.NORTH,
    description: 'Quyết đoán, vững chãi. Nam tính kiên định.',
    voiceName: 'Alnilam'
  },

  // --- GIỌNG NỮ (FEMALE) ---
  {
    id: 'puck',
    name: 'Puck (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Năng động, trẻ trung. Hoàn hảo cho giới trẻ.',
    voiceName: 'Puck'
  },
  {
    id: 'aoide',
    name: 'Aoide (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Trong trẻo, giàu nhạc tính. Giọng nghệ sĩ.',
    voiceName: 'Aoide'
  },
  {
    id: 'kore',
    name: 'Kore (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Thanh tao, nhẹ nhàng. Phim tâm lý.',
    voiceName: 'Kore'
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopeia (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Sang trọng, sắc sảo. Hơi hướng thần thoại.',
    voiceName: 'Cassiopeia'
  },
  {
    id: 'vindemiatrix',
    name: 'Vindemiatrix (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Dịu dàng, hiền thục. Tông trung tính.',
    voiceName: 'Vindemiatrix'
  },
  {
    id: 'sadachbia',
    name: 'Sadachbia (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Sống động, tươi tắn. Tông trầm cá tính.',
    voiceName: 'Sadachbia'
  },
  {
    id: 'laomedeia',
    name: 'Laomedeia (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Sôi nổi, cao vút. Vai diễn tích cực.',
    voiceName: 'Laomedeia'
  },
  {
    id: 'achernar',
    name: 'Achernar (NỮ)',
    gender: Gender.FEMALE,
    accent: Accent.NORTH,
    description: 'Mềm mại, thanh thoát. Vẻ đẹp thuần khiết.',
    voiceName: 'Achernar'
  }
];

export const ACCENTS = Object.values(Accent);
export const EMOTIONS = Object.values(Emotion);
export const CONTENT_TYPES = Object.values(ContentType);

export const EMOTION_PROMPTS: Record<Emotion, string> = {
  [Emotion.NEUTRAL]: 'với tông giọng bình thường, điềm tĩnh',
  [Emotion.HAPPY]: 'với tông giọng vui tươi, yêu đời',
  [Emotion.EXCITED]: 'với tông giọng hào hứng, phấn khích',
  [Emotion.INSPIRATIONAL]: 'với tông giọng truyền cảm hứng, sâu sắc',
  [Emotion.SAD]: 'với tông giọng u buồn, chậm rãi, nghẹn ngào',
  [Emotion.ANGRY]: 'với tông giọng giận dữ, gắt gỏng, mạnh mẽ',
  [Emotion.WHISPER]: 'với tông giọng thì thầm, bí mật, nhẹ nhàng',
  [Emotion.ROMANTIC]: 'với tông giọng lãng mạn, ngọt ngào, trìu mến',
  [Emotion.DRAMATIC]: 'với tông giọng kịch tính, nhấn nhá cường điệu',
  [Emotion.MYSTERIOUS]: 'với tông giọng bí ẩn, lôi cuốn, tò mò'
};

export const CONTENT_TYPE_PROMPTS: Record<ContentType, string> = {
  [ContentType.PODCAST]: 'Phong cách Podcast: trò chuyện tự nhiên.',
  [ContentType.TVC]: 'Phong cách TVC Quảng cáo: nhấn nhá mạnh mẽ.',
  [ContentType.STORY]: 'Phong cách Kể chuyện: truyền cảm.',
  [ContentType.DOC]: 'Phong cách Thuyết minh: điềm đạm.',
  [ContentType.REVIEW]: 'Phong cách Review phim: kịch tính.'
};
