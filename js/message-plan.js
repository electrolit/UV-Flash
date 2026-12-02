/** 0x53 erases 8192 bytes but can restore only the first 5120 bytes. */
export function planMessageUpdate(current, replacement) {
  if (!(current instanceof Uint8Array) || current.length !== 8192 || !(replacement instanceof Uint8Array) || replacement.length !== 640) throw new Error('Invalid message area backup or replacement size.');
  if (current.subarray(5120).some(byte => byte !== 0xff)) throw new Error('The reserved tail contains data this firmware cannot restore. Nothing was written.');
  const target = current.slice();
  target.set(replacement);
  return target;
}
