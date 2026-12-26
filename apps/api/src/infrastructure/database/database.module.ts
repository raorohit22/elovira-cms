import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { MigrationRunnerService } from './migration-runner.service';
import { DatabaseSeederService } from './database-seeder.service';
import { ClinicalSeederService } from './clinical-seeder.service';
import { OperationalSeederService } from './operational-seeder.service';
import { DiagnosticsPharmacySeederService } from './diagnostics-pharmacy-seeder.service';
import { FinancialSeederService } from './financial-seeder.service';
import { SecuritySeederService } from './security-seeder.service';
import { SettingsSeederService } from './settings-seeder.service';
import { CmsWorkspaceSeederService } from './cms-workspace-seeder.service';
import { SpecialtyClinicalSeederService } from './specialty-clinical-seeder.service';
import { MastersSeederService } from './masters-seeder.service';

@Global()
@Module({
  providers: [
    DatabaseService,
    MigrationRunnerService,
    DatabaseSeederService,
    ClinicalSeederService,
    OperationalSeederService,
    DiagnosticsPharmacySeederService,
    FinancialSeederService,
    SecuritySeederService,
    SettingsSeederService,
    CmsWorkspaceSeederService,
    SpecialtyClinicalSeederService,
    MastersSeederService,
  ],
  exports: [
    DatabaseService,
    MigrationRunnerService,
    DatabaseSeederService,
    ClinicalSeederService,
    OperationalSeederService,
    DiagnosticsPharmacySeederService,
    FinancialSeederService,
    SecuritySeederService,
    SettingsSeederService,
    CmsWorkspaceSeederService,
    SpecialtyClinicalSeederService,
    MastersSeederService,
  ],
})
export class DatabaseModule {}
