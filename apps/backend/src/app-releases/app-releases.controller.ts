import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UsersService } from '../users/users.service';
import { AppReleasesService } from './app-releases.service';
import { releaseUploadMulterOptions } from './app-releases.constants';
import { CiUploadDto, CreateAppReleaseDto, LatestAppReleaseQueryDto, UpdateAppReleaseDto } from './dto';

@ApiTags('app-releases')
@Controller()
export class AppReleasesController {
  constructor(
    private readonly appReleasesService: AppReleasesService,
    private readonly usersService: UsersService,
  ) {}

  @Get('app-releases/latest')
  @ApiOperation({ summary: 'Versao publicada mais recente por plataforma/variante (mobile)' })
  getLatest(@Query() query: LatestAppReleaseQueryDto) {
    const platform = query.platform ?? 'ANDROID';
    const variant = query.variant ?? 'vitaguard';
    return this.appReleasesService.getLatestPublished({ platform, variant });
  }

  @Get('app-releases')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async listPortal(@Req() req: Request & { user: { id: string } }) {
    const me = await this.usersService.findOne(req.user.id);
    return this.appReleasesService.listPortalReleases(me);
  }

  @Get('app-releases/:id/download')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async downloadPortal(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Res() res: Response,
  ) {
    const me = await this.usersService.findOne(req.user.id);
    await this.appReleasesService.streamPortalDownload(id, me, res);
  }

  @Get('admin/app-releases/store-archives')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiBearerAuth()
  listStoreArchives() {
    return this.appReleasesService.listStoreArchives();
  }

  @Get('admin/app-releases')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiBearerAuth()
  listAdmin() {
    return this.appReleasesService.listAdminReleases();
  }

  @Get('admin/app-releases/:id/download')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiBearerAuth()
  async downloadAdmin(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Res() res: Response,
  ) {
    await this.appReleasesService.streamAdminDownload(id, req.user.id, res);
  }

  @Post('admin/app-releases')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', releaseUploadMulterOptions))
  async uploadAdmin(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CreateAppReleaseDto,
    @Req() req: Request & { user: { id: string } },
  ) {
    if (!file) {
      throw new BadRequestException('Arquivo obrigatorio');
    }

    return this.appReleasesService.createFromUpload({
      file,
      variant: body.variant,
      version: body.version,
      buildNumber: Number(body.buildNumber),
      artifactKind: body.artifactKind,
      platform: body.platform,
      format: body.format,
      storeTarget: body.storeTarget,
      releaseNotes: body.releaseNotes,
      audienceRoles: body.audienceRoles,
      audienceContacts: body.audienceContacts,
      published: body.published === true || body.published === 'true',
      storeUploadStatus: body.storeUploadStatus,
      source: 'MANUAL',
      uploadedById: req.user.id,
    });
  }

  @Patch('admin/app-releases/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiBearerAuth()
  update(
    @Param('id') id: string,
    @Body() body: UpdateAppReleaseDto,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.appReleasesService.updateRelease(id, req.user.id, body);
  }

  @Delete('admin/app-releases/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN_MASTER')
  @ApiBearerAuth()
  delete(@Param('id') id: string, @Req() req: Request & { user: { id: string } }) {
    return this.appReleasesService.deleteRelease(id, req.user.id);
  }

  @Post('admin/app-releases/ci')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', releaseUploadMulterOptions))
  async uploadCi(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: CiUploadDto,
    @Req() req: Request,
  ) {
    const token = req.headers['x-release-token'];
    const expected = process.env.RELEASE_UPLOAD_TOKEN;

    if (!expected || token !== expected) {
      throw new UnauthorizedException('Token de release invalido');
    }

    if (!file) {
      throw new BadRequestException('Arquivo obrigatorio');
    }

    return this.appReleasesService.createFromUpload({
      file,
      variant: body.variant,
      version: body.version,
      buildNumber: Number(body.buildNumber),
      artifactKind: body.artifactKind,
      platform: body.platform,
      format: body.format,
      storeTarget: body.storeTarget,
      releaseNotes: body.releaseNotes,
      audienceRoles: body.audienceRoles,
      audienceContacts: body.audienceContacts,
      published: body.published === true || body.published === 'true',
      storeUploadStatus: body.storeUploadStatus,
      source: 'CI',
    });
  }
}
