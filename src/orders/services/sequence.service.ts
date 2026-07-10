import { Injectable } from '@nestjs/common';

@Injectable()
export class SequenceService {
  private sequence: number = 0;

  getNextSequence(): number {
    this.sequence += 1;
    return this.sequence;
  }
}
