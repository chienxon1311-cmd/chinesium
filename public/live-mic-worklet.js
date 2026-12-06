// Thu micro: giảm mẫu xuống 16 kHz, đổi sang PCM 16-bit, gửi từng khúc ~100 ms.
class MicCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.pos = 0;
    this.acc = 0;
    this.accN = 0;
    this.buf = new Int16Array(1600);
    this.len = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.acc += ch[i];
      this.accN++;
      this.pos += 1;
      if (this.pos >= this.ratio) {
        this.pos -= this.ratio;
        const v = Math.max(-1, Math.min(1, this.acc / this.accN));
        this.acc = 0;
        this.accN = 0;
        this.buf[this.len++] = v < 0 ? v * 0x8000 : v * 0x7fff;
        if (this.len === this.buf.length) {
          let peak = 0;
          for (let j = 0; j < this.len; j++) peak = Math.max(peak, Math.abs(this.buf[j]));
          this.port.postMessage({ pcm: this.buf.buffer, peak: peak / 32768 }, [this.buf.buffer]);
          this.buf = new Int16Array(1600);
          this.len = 0;
        }
      }
    }
    return true;
  }
}
registerProcessor("mic-capture", MicCapture);
