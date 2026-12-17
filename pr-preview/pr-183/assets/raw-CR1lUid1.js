import { B as BaseDecoder } from './decoder.worker-BHHKIoHU.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
