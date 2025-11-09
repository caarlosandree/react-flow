import { SetMetadata } from '@nestjs/common';

/**
 * Decorator para marcar rotas como públicas.
 * 
 * Rotas marcadas com este decorator não requerem autenticação JWT.
 * 
 * @example
 * ```typescript
 * @Public()
 * @Get('public-endpoint')
 * getPublicData() {
 *   return { message: 'Public data' };
 * }
 * ```
 */
export const Public = () => SetMetadata('isPublic', true);

