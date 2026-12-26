/* Saytdagi ovozlar va audio fayl nomi. Fayl: docs/a/<ovoz>/<clipId(matn)>.mp3 */
const VOICES = [{ id: 'olivia', n: 'Olivia', a: 'Qiz bola ovozi' }, { id: 'daniel', n: 'Daniel', a: 'O‘g‘il bola ovozi' }];
const introOf = v => `Hello, my name is ${v.n}.`;
const clipId = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
if (typeof module !== 'undefined') module.exports = { VOICES, introOf, clipId };
