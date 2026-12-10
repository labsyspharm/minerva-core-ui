import { B as BaseDecoder } from './decoder.worker-fr2ESVBM.js';

class RawDecoder extends BaseDecoder {
  decodeBlock(buffer) {
    return buffer;
  }
}

export { RawDecoder as default };
