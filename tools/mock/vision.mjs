// Заглушка модели для проверки без интернета: точки манекена с тестового видео.
const M = { 0: [0, 172, -10], 7: [9, 170, -1], 8: [-9, 170, -1], 11: [19, 141, 0], 12: [-19, 141, 0], 13: [31, 115, -8], 14: [-31, 115, -8], 15: [11, 126, -36], 16: [-9, 126, -36], 23: [11, 92, 0], 24: [-11, 92, 0], 25: [17, 50, -8], 26: [-17, 50, -4], 27: [19, 9, -2], 28: [-20, 9, 6] };
const c = Math.cos(.0749), s = Math.sin(.0749);
function pts(aspect, zoom) { return Array.from({ length: 33 }, (_, i) => { const [x, y, z] = M[i] || M[0], dy = y - 150, dz = z + 420, f = dz * c - dy * s, v = dy * c + dz * s; return { x: .5 + x / f / .47 / 2 / aspect / zoom, y: .5 - v / f / .47 / 2 / zoom, visibility: .95 }; }); }
export const FilesetResolver = { forVisionTasks: async () => ({}) };
export const PoseLandmarker = { createFromOptions: async () => ({ detectForVideo: cv => { const full = window.__full ||= Math.max(cv.width, cv.height); return { landmarks: [pts(cv.width / cv.height, 1)] }; } }) };
