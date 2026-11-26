import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';

@Injectable()
export class FeedbackService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateFeedbackDto) {
    const contact = dto.contact?.trim();
    return this.prisma.manualFeedback.create({
      data: {
        kind: dto.kind,
        message: dto.message.trim(),
        contact: contact ? contact : null,
      },
      select: { id: true },
    });
  }
}
