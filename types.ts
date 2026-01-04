
export enum Accent {
  NORTH = 'Miền Bắc',
  CENTRAL = 'Miền Trung',
  SOUTH = 'Miền Nam'
}

export enum Emotion {
  NEUTRAL = 'Bình thường',
  HAPPY = 'Vui vẻ',
  EXCITED = 'Hào hứng',
  INSPIRATIONAL = 'Truyền cảm hứng',
  SAD = 'U buồn',
  ANGRY = 'Giận dữ',
  WHISPER = 'Thì thầm',
  ROMANTIC = 'Lãng mạn',
  DRAMATIC = 'Kịch tính',
  MYSTERIOUS = 'Bí ẩn'
}

export enum ContentType {
  PODCAST = 'Podcast',
  TVC = 'TVC Quảng cáo',
  STORY = 'Kể chuyện',
  DOC = 'Thuyết minh',
  REVIEW = 'Review phim'
}

export enum Gender {
  MALE = 'Nam',
  FEMALE = 'Nữ'
}

export interface VoicePreset {
  id: string;
  name: string;
  gender: Gender;
  accent: Accent;
  description: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Aoide' | 'Orpheus' | 'Cassiopeia' | 'Zubenelgenubi' | 'Vindemiatrix' | 'Sadachbia' | 'Sadaltager' | 'Sulafat' | 'Algenib' | 'Rasalgethi' | 'Laomedeia' | 'Achernar' | 'Alnilam';
}

export interface DialogueTurn {
  speakerId: string;
  text: string;
  emotion: Emotion;
}

export interface Speaker {
  id: string;
  name: string;
  voicePreset: VoicePreset;
}
