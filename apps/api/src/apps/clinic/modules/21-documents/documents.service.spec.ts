/**
 * @fileoverview Clinic Documents & Core File Storage Integration Unit Test
 * @module apps/clinic/modules/21-documents/documents.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsService } from './documents.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { FileStorageService } from '../../../../modules/files/file-storage.service';

describe('Clinic DocumentsService (Core FileStorage Integration)', () => {
  let service: DocumentsService;
  let memoryStore: ClinicMemoryStore;
  let fileStorage: FileStorageService;

  const tenantId = 'tenant_clinic_test';
  const patientId = 'pat_test_001';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsService,
        ClinicMemoryStore,
        {
          provide: FileStorageService,
          useValue: {
            storeFile: jest.fn().mockResolvedValue({
              id: 'file_mock_12345',
              originalName: 'test.pdf',
              mimeType: 'application/pdf',
              sizeBytes: 2048,
              sha256Checksum: 'abcdef1234567890',
            }),
          },
        },
      ],
    }).compile();

    service = module.get<DocumentsService>(DocumentsService);
    memoryStore = module.get<ClinicMemoryStore>(ClinicMemoryStore);
    fileStorage = module.get<FileStorageService>(FileStorageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delegate binary storage to FileStorageService and persist clinical document', async () => {
    const buffer = Buffer.from('mock pdf content');
    const doc = await service.uploadDocument(
      tenantId,
      patientId,
      {
        documentName: 'Lab_Report.pdf',
        documentCategory: 'LAB_SCAN',
        mimeType: 'application/pdf',
      },
      buffer,
      'usr_doctor_01',
    );

    expect(doc).toBeDefined();
    expect(doc.id).toBeDefined();
    expect(doc.filePath).toBe('file_mock_12345');
    expect(doc.fileSizeBytes).toBe(2048);
    expect(doc.documentCategory).toBe('LAB_SCAN');
    expect(fileStorage.storeFile).toHaveBeenCalledWith('Lab_Report.pdf', 'application/pdf', buffer, true);

    const list = await service.listDocuments(tenantId, patientId);
    expect(list.length).toBe(1);
    expect(list[0].documentName).toBe('Lab_Report.pdf');
  });
});
