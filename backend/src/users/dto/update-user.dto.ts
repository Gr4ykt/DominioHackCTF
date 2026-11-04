import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'username solo admite letras, números, guiones y guion bajo',
  })
  username?: string;

  // El avatar ya NO se setea por aquí: antes era una URL libre (vector de
  // XSS/SSRF). Ahora se sube el archivo a POST /users/:id/avatar y el servidor
  // lo procesa. El campo se elimina a propósito.
}
