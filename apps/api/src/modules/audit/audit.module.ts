import { Module, Global } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { HashChainService } from './services/hash-chain.service';

@Global()
@Module({
  controllers: [AuditController],
  providers: [AuditService, HashChainService],
  exports: [AuditService, HashChainService],
})
export class AuditModule {}
