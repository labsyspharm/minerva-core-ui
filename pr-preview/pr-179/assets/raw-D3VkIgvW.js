import { B as BaseDecoder } from './decoder.worker-CES_wn6p.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
