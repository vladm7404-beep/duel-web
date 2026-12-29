// Классы из Зала призвания. Способности у героя свои, класс их только подкручивает. Приходит в адресе: #f6-torg-fight-gift.
export const CLASS = (location.hash.match(/fight|kill|mage|shot|ward/) || [''])[0], GIFT = location.hash.includes('gift') ? 1.1 : 1;
/** tough доля урона по герою, swift бег, near удар вблизи, back удар в спину, crit прибавка к шансу, zap сила стихии, wait её перезарядка, mag патроны, far дальность броска, pierce сколько врагов пробивает, guard раз в сколько секунд щит гасит удар. */
const NONE = { tough: 1, swift: 1, near: 1, back: 1, crit: 0, zap: 1, wait: 4, mag: 1, far: 1, pierce: 0, guard: 0 };
export const CLASSES = {
  fight: { name: 'Боец', about: 'Крепче, а вблизи бьёт сильнее', c: '#ff5a48', tough: .78, near: 1.35 },
  kill: { name: 'Убийца', about: 'Быстрее, а в спину бьёт почти вдвое', c: '#b98cff', swift: 1.15, back: 1.8, crit: .08 },
  mage: { name: 'Маг', about: 'Удар стихии сильнее и чаще', c: '#7ab4ff', zap: 1.5, wait: 2.6 },
  shot: { name: 'Стрелок', about: 'Больше патронов, выстрел пробивает насквозь', throws: 'Бросает дальше и пробивает насквозь', c: '#ffb45a', mag: 1.4, far: 1.3, pierce: 2 },
  ward: { name: 'Страж', about: 'Меньше урона, а раз в 9 секунд щит гасит удар', c: '#dfe8ff', tough: .85, guard: 9 } };
export const K = { ...NONE, ...CLASSES[CLASS] };
/** Кого башня видит в герое: послушаешься, получишь подарок. */
export const FATE = { torg: 'fight', ella: 'kill', lulu: 'mage', zuza: 'shot', vados: 'shot', kon: 'ward' };
