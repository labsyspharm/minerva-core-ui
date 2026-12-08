import { B as BaseDecoder } from './decoder.worker-BjuDdi24.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
