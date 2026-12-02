export const FLASH_LIMIT = 60 * 1024;
export const CHUNK = 1024;
export function crc16(data) {
  let crc = 0;
  for (const byte of data) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
  }
  return crc;
}
export function bootFrame(cmd, arg, data = new Uint8Array()) {
  if (!(data instanceof Uint8Array) || data.length > 2048) throw new Error('Invalid bootloader payload.');
  const out = new Uint8Array(data.length + 8);
  out.set([0xaa, cmd, arg, data.length >>> 8, data.length & 255]);
  out.set(data, 5);
  const crc = crc16(out.subarray(1, out.length - 3));
  out.set([crc >>> 8, crc & 255, 0xef], out.length - 3);
  return out;
}
export function parseBootFrame(bytes) {
  if (bytes.length < 8 || bytes[0] !== 0xaa) throw new Error('Invalid bootloader frame.');
  const n = (bytes[3] << 8) | bytes[4];
  if (n > 2048 || bytes.length !== n + 8 || bytes.at(-1) !== 0xef) throw new Error('Invalid bootloader frame length/footer.');
  const received = (bytes[n + 5] << 8) | bytes[n + 6];
  if (received !== crc16(bytes.subarray(1, n + 5))) throw new Error('Bootloader reply CRC mismatch.');
  return {cmd: bytes[1], arg: bytes[2], data: bytes.slice(5, n + 5)};
}
export function validateFirmware(bytes, release) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 24) throw new Error('The firmware file is incomplete.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = bytes[0], size = view.getUint32(1), secondRegion = view.getUint32(5);
  if (count !== 1 || secondRegion !== 0 || size <= 0 || size > FLASH_LIMIT || bytes.length !== size + 16) throw new Error('Expected a one-region BF application file no larger than 60 KiB.');
  if (release?.payloadBytes !== undefined && size !== release.payloadBytes) throw new Error('Firmware size does not match the selected release.');
  if (bytes.subarray(9,16).some(byte => byte !== 0)) throw new Error('Unexpected BF header.');
  // The first two BF packages are unencrypted. These are the application vectors.
  const sp = view.getUint32(16, true), reset = view.getUint32(20, true);
  if (sp <= 0x20000000 || sp > 0x20004000 || !(reset & 1) || reset < 0x08001000 || reset >= 0x08010000) throw new Error('Invalid application vectors. This is not a supported application image.');
  return {payload: bytes.slice(16), size, packages: Math.ceil(size / CHUNK), sp, reset};
}
export async function verifyFirmware(bytes, release) {
  if (!release?.installable || !/^[a-f0-9]{64}$/i.test(release.sha256 || '')) throw new Error('This release is not approved for installation.');
  const image = validateFirmware(bytes, release);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  if (hash !== release.sha256.toLowerCase()) throw new Error('SHA-256 mismatch. Nothing will be written. Download the release again.');
  return {...image, hash};
}
export function updatePacket(payload, sequence) {
  const total = Math.ceil(payload.length / CHUNK);
  if (!Number.isInteger(sequence) || sequence < 0 || sequence >= total) throw new Error('Invalid update packet number.');
  const data = new Uint8Array(CHUNK); // KDH expects final packet padding with zeroes.
  data.set(payload.subarray(sequence * CHUNK, (sequence + 1) * CHUNK));
  return bootFrame(0x03, sequence, data);
}

export class BootLink {
  constructor(port, log = () => {}) { this.port = port; this.log = log; this.buffer = []; this.closed = true; this.wake = null; }
  async open() {
    await this.port.open({baudRate: 115200, dataBits: 8, stopBits: 1, parity: 'none', flowControl: 'none'});
    this.closed = false;
    try {
      if (this.port.setSignals) await this.port.setSignals({dataTerminalReady: true, requestToSend: true});
      this.writer = this.port.writable.getWriter();
      this.reader = this.port.readable.getReader();
      this.pump = this.readLoop();
    } catch (error) { await this.close(); throw error; }
  }
  async readLoop() {
    try {
      while (!this.closed) {
        const {value, done} = await this.reader.read();
        if (done) break;
        if (this.buffer.length + value.length > 16384) throw new Error('Unexpected serial data overflow.');
        this.buffer.push(...value);
        this.wake?.();
      }
    } catch (error) { this.readError = error; }
    finally { this.closed = true; this.wake?.(); }
  }
  async take(n, deadline) {
    while (this.buffer.length < n) {
      if (this.closed) throw new Error('The serial connection was lost. Reconnect the radio before trying again.');
      const delay = deadline - performance.now();
      if (delay <= 0) return null;
      await new Promise(resolve => {
        const timer = setTimeout(() => { this.wake = null; resolve(); }, delay);
        this.wake = () => { clearTimeout(timer); this.wake = null; resolve(); };
      });
    }
    return Uint8Array.from(this.buffer.splice(0,n));
  }
  async receive(timeout = 2000) {
    const deadline = performance.now() + timeout;
    let header;
    do { header = await this.take(1, deadline); if (!header) return null; } while (header[0] !== 0xaa);
    const head = await this.take(4, deadline);
    if (!head) return null;
    const n = (head[2] << 8) | head[3];
    if (n > 2048) throw new Error('Unexpected bootloader reply size.');
    const rest = await this.take(n + 3, deadline);
    if (!rest) return null;
    const reply = new Uint8Array(n + 8); reply[0] = 0xaa; reply.set(head,1); reply.set(rest,5);
    try { return parseBootFrame(reply); } catch { return null; }
  }
  async send(cmd, arg = 0, data = new Uint8Array(), attempts = 5) {
    const frame = bootFrame(cmd, arg, data);
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (this.closed) throw new Error('Serial port is disconnected.');
      this.buffer.length = 0;
      await this.writer.write(frame);
      const reply = await this.receive();
      if (reply?.arg === 0x06) return reply;
      if (reply && reply.cmd !== 0xe2) throw new Error(`Bootloader refused command 0x${cmd.toString(16)} (code 0x${reply.cmd.toString(16)}).`);
      this.log(`Retry ${attempt+1}/${attempts}: command 0x${cmd.toString(16)}${reply ? ' rejected' : ' not acknowledged'}.`);
    }
    throw new Error(`No valid acknowledgement for command 0x${cmd.toString(16)}. The operation did not complete.`);
  }
  handshake() { return this.send(0x01, 0, new TextEncoder().encode('BOOTLOADER')); }
  async flash(image, onProgress = () => {}) {
    if (!(image?.payload instanceof Uint8Array) || image.size <= 0 || image.size !== image.payload.length || image.size > FLASH_LIMIT || image.packages !== Math.ceil(image.size/CHUNK)) throw new Error('No verified firmware is ready.');
    await this.handshake();
    await this.send(0x04, 0, Uint8Array.of(image.packages));
    for (let seq = 0; seq < image.packages; seq++) {
      const packet = updatePacket(image.payload, seq);
      await this.send(0x03, seq, packet.subarray(5, packet.length-3));
      onProgress(seq+1, image.packages);
    }
    this.log('All packages acknowledged; waiting for the final acknowledgement.');
    await this.send(0x45, 0, new Uint8Array(), 2);
    this.log('Final acknowledgement received.');
  }
  async close() {
    this.closed = true; this.wake?.();
    try { await this.reader?.cancel(); } catch {}
    try { await this.pump; } catch {}
    try { this.reader?.releaseLock(); } catch {}
    try { this.writer?.releaseLock(); } catch {}
    try { await this.port.close(); } catch {}
  }
}
