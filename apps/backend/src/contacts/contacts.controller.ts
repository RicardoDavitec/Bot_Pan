import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ContactsService } from './contacts.service';
import { CreateContactDto, EndContactDto, InviteContactDto, UpdateContactDto } from './dto';
import { LeaveContactRoleDto } from './dto/leave-contact-role.dto';

@ApiTags('contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um contato de emergência do usuário autenticado' })
  @ApiResponse({ status: 201, description: 'Contato criado com sucesso' })
  @ApiResponse({ status: 409, description: 'Contato duplicado para o usuário' })
  create(@Request() req: { user: { id: string } }, @Body() dto: CreateContactDto) {
    return this.contactsService.create(req.user.id, dto);
  }

  @Post('invite')
  @ApiOperation({ summary: 'Entrada manual: vínculo se já tem conta, senão convite por SMS/e-mail (resposta neutra)' })
  invite(@Request() req: { user: { id: string } }, @Body() dto: InviteContactDto) {
    return this.contactsService.invite(req.user.id, dto);
  }

  @Post('invite/:id/resend')
  @ApiOperation({ summary: 'Reenvia aviso de vínculo pendente ou convite (1x por hora)' })
  @ApiResponse({ status: 429, description: 'Já enviado na última hora' })
  resendInvite(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.contactsService.resendInvite(req.user.id, id);
  }

  @Post('for-user/:userId')
  @UseGuards(RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Convida usuário existente em nome do titular' })
  @ApiResponse({ status: 201, description: 'Vínculo PENDENTE criado' })
  createForUser(
    @Request() req: { user: { id: string } },
    @Param('userId') userId: string,
    @Body() dto: CreateContactDto,
  ) {
    return this.contactsService.create(userId, dto, req.user.id);
  }

  @Post('for-user/:userId/invite')
  @UseGuards(RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Entrada manual em nome do titular' })
  inviteForUser(
    @Request() req: { user: { id: string } },
    @Param('userId') userId: string,
    @Body() dto: InviteContactDto,
  ) {
    return this.contactsService.invite(userId, dto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Lista contatos do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de contatos' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.contactsService.findAll(req.user.id);
  }

  @Get('for-user/:userId')
  @UseGuards(RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Lista contatos de emergência de outro usuário' })
  @ApiResponse({ status: 200, description: 'Lista de contatos' })
  findAllForUser(@Param('userId') userId: string) {
    return this.contactsService.findAll(userId, { includeEnded: true });
  }

  @Get('my-invites')
  @ApiOperation({ summary: 'Convites pendentes recebidos pelo usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Convites PENDENTE' })
  findMyInvites(@Request() req: { user: { id: string } }) {
    return this.contactsService.findMyPendingInvites(req.user.id);
  }

  @Post('invites/:id/accept')
  @ApiOperation({ summary: 'Aceita convite: vinculo ATIVO e contact = true' })
  @ApiResponse({ status: 201, description: 'Convite aceito' })
  @ApiResponse({ status: 404, description: 'Convite nao encontrado' })
  acceptInvite(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.contactsService.acceptInvite(req.user.id, id);
  }

  @Post('invites/:id/decline')
  @ApiOperation({ summary: 'Recusa convite: vínculo ENCERRADO pelo contato' })
  @ApiResponse({ status: 404, description: 'Convite nao encontrado' })
  declineInvite(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: EndContactDto,
  ) {
    return this.contactsService.declineInvite(req.user.id, id, dto.reason);
  }

  @Delete('for-user/:userId/:id')
  @UseGuards(RolesGuard)
  @Roles('OPERADOR', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Encerra vínculo ou cancela convite do titular, com motivo' })
  removeForUser(
    @Request() req: { user: { id: string } },
    @Param('userId') userId: string,
    @Param('id') id: string,
    @Body() dto: EndContactDto,
  ) {
    return this.contactsService.removeByOperator(userId, id, req.user.id, dto.reason);
  }

  @Get('supporting')
  @ApiOperation({ summary: 'Titulares que o usuário apoia como contato (vínculos ATIVO)' })
  findSupporting(@Request() req: { user: { id: string } }) {
    return this.contactsService.findMySupportLinks(req.user.id);
  }

  @Post('supporting/retire')
  @ApiOperation({ summary: 'Deixa o papel de contato: contact = false e encerra todos os vínculos abertos' })
  @ApiResponse({ status: 400, description: 'Perfil Contato não retira o papel' })
  retireContactRole(@Request() req: { user: { id: string } }, @Body() dto: LeaveContactRoleDto) {
    return this.contactsService.retireContactRole(req.user.id, dto);
  }

  @Post('supporting/:id/leave')
  @ApiOperation({ summary: 'Contato encerra o vínculo com um titular, com justificativa' })
  @ApiResponse({ status: 404, description: 'Vinculo nao encontrado' })
  leaveSupporting(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: LeaveContactRoleDto,
  ) {
    return this.contactsService.leaveAsContact(req.user.id, id, dto);
  }

  /** @deprecated PF6: use GET /contacts/supporting. */
  @Get('my-support-links')
  @ApiOperation({ summary: 'Lista titulares para os quais o usuario e contato de apoio ativo' })
  @ApiResponse({ status: 200, description: 'Vinculos ativos como contato de apoio' })
  findMySupportLinks(@Request() req: { user: { id: string } }) {
    return this.contactsService.findMySupportLinks(req.user.id);
  }

  /** @deprecated PF6: use POST /contacts/supporting/:id/leave. */
  @Post('leave-as-contact/:id')
  @ApiOperation({ summary: 'Contato de apoio encerra vinculo com justificativa (delecao logica)' })
  @ApiResponse({ status: 200, description: 'Vinculo encerrado com sucesso' })
  @ApiResponse({ status: 404, description: 'Vinculo nao encontrado' })
  leaveAsContact(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: LeaveContactRoleDto,
  ) {
    return this.contactsService.leaveAsContact(req.user.id, id, dto);
  }

  @Get('search')
  @ApiOperation({ summary: 'Busca pessoa por nome (exato, depois similar); só nome e município; 2 buscas / 15 min' })
  @ApiResponse({ status: 200, description: 'Até 5 resultados' })
  @ApiResponse({ status: 429, description: 'Limite de buscas; usar entrada manual' })
  search(@Request() req: { user: { id: string } }, @Query('name') name?: string) {
    return this.contactsService.search(req.user.id, name);
  }

  @Get('search/:id/preview')
  @ApiOperation({ summary: 'Dados da pessoa escolhida na busca, para preencher o formulário' })
  searchPreview(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.contactsService.searchPreview(req.user.id, id);
  }

  @Get('peers')
  @ApiOperation({ summary: 'Lista co-contatos de emergencia para perfil de apoio' })
  @ApiResponse({ status: 200, description: 'Co-contatos agrupados por usuario proprietario' })
  findPeers(@Request() req: { user: { id: string } }) {
    return this.contactsService.findPeersForContactUser(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um contato do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Contato encontrado' })
  @ApiResponse({ status: 404, description: 'Contato não encontrado' })
  findOne(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.contactsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um contato do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Contato atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Contato não encontrado' })
  update(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: UpdateContactDto,
  ) {
    return this.contactsService.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Encerra vínculo ou cancela convite do usuário autenticado (motivo opcional)' })
  @ApiResponse({ status: 200, description: 'Contato removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Contato não encontrado' })
  remove(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: EndContactDto,
  ) {
    return this.contactsService.remove(req.user.id, id, dto.reason);
  }
}
