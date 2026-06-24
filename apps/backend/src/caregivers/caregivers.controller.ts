import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCaregiverDto, UpdateCaregiverDto } from './dto';
import { CaregiversService } from './caregivers.service';

@ApiTags('caregivers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'ADMIN_MASTER')
@Controller('caregivers')
export class CaregiversController {
  constructor(private readonly caregiversService: CaregiversService) {}

  @Get()
  @ApiOperation({ summary: 'Lista cuidadores cadastrados' })
  findAll() {
    return this.caregiversService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra cuidador com horários semanais' })
  create(@Body() dto: CreateCaregiverDto) {
    return this.caregiversService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza cuidador e horários' })
  update(@Param('id') id: string, @Body() dto: UpdateCaregiverDto) {
    return this.caregiversService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove cuidador' })
  remove(@Param('id') id: string) {
    return this.caregiversService.remove(id);
  }
}
