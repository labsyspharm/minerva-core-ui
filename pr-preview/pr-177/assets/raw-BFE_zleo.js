import { B as BaseDecoder } from './decoder.worker-H4_AkssD.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
