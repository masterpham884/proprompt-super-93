
import { StyleOption } from './types';

export const STYLE_LIBRARY: StyleOption[] = [
  { value: "cinematic", label: "Cinematic (Điện ảnh)", prompt: "Photorealistic, 8k, cinematic lighting, shot on Arri Alexa, depth of field, high contrast, movie aesthetic, detailed textures." },
  { value: "3d_animation", label: "3D Animation (Hoạt hình 3D)", prompt: "3D Animation style, Pixar/Disney inspired, cute characters, bright vivid colors, soft global illumination, octane render, smooth surfaces, expressive animation." },
  { value: "2d_animation", label: "2D Animation (Hoạt hình 2D)", prompt: "Traditional 2D animation, hand-drawn lines, flat coloring, classic Disney or Studio Ghibli aesthetic, fluid movement, artistic backgrounds, storytelling framing." },
  { value: "anime", label: "Anime (Hoạt hình Nhật)", prompt: "Japanese Anime style, vibrant lush backgrounds, cel shading, detailed line art, emotional eyes, dynamic angles, Makoto Shinkai inspired lighting." },
  { value: "music_video", label: "Music Video (MV Ca nhạc)", prompt: "Music Video aesthetic, stylized lighting, rhythmic editing, creative camera transitions, mood-driven atmosphere, performance shots, fashion-forward." },
  { value: "monologue", label: "Monologue (Tự sự)", prompt: "Intimate close-up, fourth wall break, confessional style, soft natural lighting, shallow depth of field (bokeh), focus on facial micro-expressions." },
  { value: "fast_paced", label: "Fast Paced (Hành động nhanh)", prompt: "Action movie style, dynamic camera movement, whip pans, motion blur, high energy, quick cuts, intense atmosphere." },
  { value: "slow_motion", label: "Slow Motion (Quay chậm)", prompt: "Super slow motion, Phantom Flex camera, 1000fps, emotional weight, capturing micro-details, floating particles, dreamlike quality." },
  { value: "cyberpunk", label: "Cyberpunk (Sci-Fi)", prompt: "Cyberpunk style, neon lights, futuristic city, rain-slicked streets, high tech low life, purple and blue color palette, holographic effects." },
  { value: "vintage", label: "Vintage (Cổ điển 1950s)", prompt: "Vintage 1950s film style, grainy texture, black and white or sepia tone, retro fashion, classic movie feel, slight vignette." },
  { value: "nature", label: "Nature Documentary (Tài liệu)", prompt: "Nature Documentary style, 4k ultra-hd, National Geographic aesthetic, sharp focus, macro details, natural sunlight, wildlife focus." },
  { value: "drone", label: "Drone (Quay trên cao)", prompt: "Aerial drone shot, bird's eye view, wide angle landscape, smooth gliding motion, epic scale, sweeping panorama." },
  { value: "horror", label: "Horror (Kinh dị)", prompt: "Horror movie style, dark and moody, low key lighting, ominous shadows, cold color temperature, unsettling atmosphere." },
  { value: "watercolor", label: "Watercolor (Màu nước)", prompt: "Watercolor painting style, artistic, soft edges, pastel colors, paper texture, dreamy atmosphere, fluid motion." },
  { value: "stop_motion", label: "Stop Motion (Đất sét)", prompt: "Stop Motion animation style, claymation texture, tactile feel, slightly jerky movement, studio lighting, depth of field." },
  { value: "combat", label: "⚔️ Combat Action (Chiến đấu)", prompt: "Intense hand-to-hand combat, raw visceral energy, sweat flying, blood textures, shaky handheld camera, heavy impact frames, debris explosion, John Wick style, high shutter speed, blur motion." },
  { value: "survival", label: "⛺ Survival Gritty (Sinh tồn)", prompt: "Post-apocalyptic survival style, gritty textures, exhausted facial expressions, dirty clothing, scavenging gear, harsh weather elements, realistic survivalist aesthetic, The Last of Us vibe, desaturated tones." },
  { value: "dark_fantasy", label: "🐉 Dark Fantasy (Giả tưởng)", prompt: "Dark Fantasy style, Elden Ring aesthetic, ancient ruins, fog-covered landscapes, mystical lighting, creature details, ethereal atmosphere, magic particle effects, cinematic framing." },
  { value: "scifi_space", label: "🚀 Space Sci-Fi (Vũ trụ)", prompt: "High-tech Sci-Fi style, sterile white environments or deep space backgrounds, futuristic HUD interfaces, metallic surfaces, Interstellar aesthetic, zero-gravity movement, anamorphic lens flares." },
  { value: "product_commercial", label: "✨ Product Commercial (Quảng cáo)", prompt: "High-end product commercial look, studio lighting, softbox reflection, clean background, slow smooth camera pan, 4k sharpness, focus on luxury details, commercial color grading." },
  { value: "travel_vlog", label: "📷 Travel Vlog (GoPro)", prompt: "GoPro Hero 11 style, wide angle fisheye, POV shot, vibrant saturation, stabilization on, adventure atmosphere, sunlight flares, immersive travel experience, realistic movement." },
  { value: "film_noir", label: "🕵️ Film Noir (Trinh thám)", prompt: "Classic Film Noir, high contrast black and white, dramatic shadows (chiaroscuro), smoke filled room, rain on windows, mysterious atmosphere, detective movie vibe, silhouette focus." },
  { value: "glitch_art", label: "📺 Glitch Art (Nghệ thuật Nhiễu)", prompt: "Datamoshing effect, digital distortion, RGB split, pixel sorting, glitchy transitions, psychedelic colors, cyberpunk chaos, experimental video art, VHS tracking error." },
  { value: "isometric", label: "🎲 Isometric 3D (Góc nhìn Game)", prompt: "Isometric view, miniature world look, tilt-shift effect, cute 3D rendered assets, clean geometry, Sims or Clash of Clans style, bright lighting, diorama aesthetic." },
  { value: "macro", label: "🔍 Macro Extreme (Siêu cận)", prompt: "Extreme Macro photography, microscopic details, focus on texture of skin/eyes/insects, shallow depth of field, biological documentary style, 100mm macro lens, sharp details." }
];

export const TAB_TITLES: Record<string, string> = {
  'home': 'Visual Prompt Engine',
  'script': 'Kịch bản Video (Script)',
  'video': 'Tối ưu Video SEO',
  'thumbnail': 'Tạo Prompt Thumbnail',
  'timelapse': 'Timelapse Generator',
  'spy': 'Spy Video Competitor',
  'guide': 'Hướng dẫn sử dụng',
  'history': 'Lịch sử Prompt',
  'settings': 'Cài đặt hệ thống'
};
