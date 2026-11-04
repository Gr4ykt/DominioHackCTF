import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { AuthUser } from '../auth/types/auth-user.js';
import { AvatarService } from './avatar.service.js';
import { ChangeRoleDto } from './dto/change-role.dto.js';
import { SetActiveDto } from './dto/set-active.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

// Límite de la subida: 4 MB. Frena subidas enormes antes de procesarlas (DoS).
const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

// Lo único que necesitamos del archivo de multer es su contenido en memoria.
interface UploadedImage {
  buffer: Buffer;
}

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly avatarService: AvatarService,
  ) {}

  // Público (B6): el leaderboard sirve de vitrina.
  @Get('leaderboard')
  leaderboard(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.usersService.leaderboard(Number(page), Number(limit));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superuser')
  @Get()
  list(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.usersService.listAll(Number(page), Number(limit));
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  profile(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.publicProfile(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.updateProfile(id, dto, user);
  }

  // Avatar servido como imagen. Público: el leaderboard y los perfiles lo
  // muestran sin sesión. nosniff + Content-Type fijo => el navegador nunca lo
  // interpreta como HTML/script.
  @Get(':id/avatar')
  @Header('Content-Type', 'image/webp')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Content-Security-Policy', "default-src 'none'")
  @Header('Cache-Control', 'public, max-age=86400')
  async avatar(
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const file = await this.avatarService.open(id);
    if (!file) throw new NotFoundException('El usuario no tiene avatar');
    res.setHeader('Content-Length', file.size);
    return new StreamableFile(file.stream, { type: 'image/webp' });
  }

  // Subir/reemplazar el avatar propio. Campo multipart `file`. El archivo se
  // re-encodea en el servidor (ver AvatarService); no se confía en el cliente.
  @UseGuards(JwtAuthGuard)
  @Post(':id/avatar')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_AVATAR_BYTES, files: 1 } }),
  )
  uploadAvatar(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: UploadedImage | undefined,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.setAvatar(id, file?.buffer, user);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/avatar')
  removeAvatar(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.removeAvatar(id, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/progress')
  progress(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.progress(id, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/flags')
  flags(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.usersService.flags(id, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superuser')
  @Patch(':id/role')
  changeRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeRoleDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.changeRole(id, dto.role, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superuser')
  @Patch(':id/active')
  setActive(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetActiveDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.setActive(id, dto.is_active, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superuser')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.remove(id, user);
  }
}
