import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { MigrationRunnerService } from './migration-runner.service';
import { DatabaseSeederService } from './database-seeder.service';

@Global()
@Module({
  providers: [DatabaseService, MigrationRunnerService, DatabaseSeederService],
  exports: [DatabaseService, MigrationRunnerService, DatabaseSeederService],
})
export class DatabaseModule {}
