import { B as BaseDecoder } from './decoder.worker-BOIbfVDL.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
