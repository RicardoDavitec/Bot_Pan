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
import { ContactsService } from './contacts.service';
import { CreateContactDto, UpdateContactDto } from './dto';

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

  @Get()
  @ApiOperation({ summary: 'Lista contatos do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Lista de contatos' })
  findAll(@Request() req: { user: { id: string } }) {
    return this.contactsService.findAll(req.user.id);
  }

  @Get('lookup-by-cpf/:cpf')
  @ApiOperation({ summary: 'Verifica existência de usuário por CPF (lookup) - uso para preenchimento de contato' })
  @ApiResponse({ status: 200, description: 'Resultado do lookup' })
  lookupByCpf(@Request() req: { user: { id: string } }, @Param('cpf') cpf: string) {
    return this.contactsService.lookupByCpf(cpf);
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