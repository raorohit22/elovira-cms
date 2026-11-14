import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { MigrationRunnerService } from './migration-runner.service';
import { DatabaseSeederService } from './database-seeder.service';
import { ClinicalSeederService } from './clinical-seeder.service';
import { OperationalSeederService } from './operational-seeder.service';

@Global()
@Module({
  providers: [DatabaseService, MigrationRunnerService, DatabaseSeederService, ClinicalSeederService, OperationalSeederService],
  exports: [DatabaseService, MigrationRunnerService, DatabaseSeederService, ClinicalSeederService, OperationalSeederService],
})
export class DatabaseModule {}
