import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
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
import { CreateContactDto, UpdateContactDto } from './dto';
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

  @Post('for-user/:userId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Cria um contato de emergência em nome de outro usuário' })
  @ApiResponse({ status: 201, description: 'Contato criado com sucesso' })
  createForUser(@Param('userId') userId: string, @Body() dto: CreateContactDto) {
    return this.contactsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista contatos do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de contatos' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.contactsService.findAll(req.user.id);
  }

  @Get('for-user/:userId')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'ADMIN_MASTER')
  @ApiOperation({ summary: '[Admin] Lista contatos de emergência de outro usuário' })
  @ApiResponse({ status: 200, description: 'Lista de contatos' })
  findAllForUser(@Param('userId') userId: string) {
    return this.contactsService.findAll(userId, { includeLeft: true });
  }

  @Get('my-support-links')
  @ApiOperation({ summary: 'Lista titulares para os quais o usuario e contato de apoio ativo' })
  @ApiResponse({ status: 200, description: 'Vinculos ativos como contato de apoio' })
  findMySupportLinks(@Request() req: { user: { id: string } }) {
    return this.contactsService.findMySupportLinks(req.user.id);
  }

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

  @Get('lookup-by-cpf/:cpf')
  @ApiOperation({ summary: 'Verifica existência de usuário por CPF (lookup) - uso para preenchimento de contato' })
  @ApiResponse({ status: 200, description: 'Resultado do lookup' })
  lookupByCpf(@Request() req: { user: { id: string } }, @Param('cpf') cpf: string) {
    return this.contactsService.lookupByCpf(cpf);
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
  @ApiOperation({ summary: 'Remove um contato do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Contato removido com sucesso' })
  @ApiResponse({ status: 404, description: 'Contato não encontrado' })
  remove(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.contactsService.remove(req.user.id, id);
  }
}
