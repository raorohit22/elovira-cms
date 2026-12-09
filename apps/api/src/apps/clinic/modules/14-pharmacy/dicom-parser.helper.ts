/**
 * @fileoverview Pure-TypeScript DICOM Part 10 Header Parser & Orthanc Proxy Helper
 * @module apps/clinic/modules/14-pharmacy/dicom-parser.helper
 * @description
 * Extracts standard DICOM Part 10 tags (`StudyInstanceUID`, `SeriesInstanceUID`, `Modality`,
 * `PatientName`, `Rows`, `Columns`) after verifying the `DICM` preamble at byte offset 128.
 */

export interface DicomStudyMetadata {
  isDicomP10: boolean;
  studyInstanceUid?: string;
  seriesInstanceUid?: string;
  sopInstanceUid?: string;
  modality?: string;
  patientName?: string;
  rows?: number;
  columns?: number;
  bitsAllocated?: number;
  byteLength: number;
  orthancStudyId?: string;
}

const STRING_VRS = new Set(['AE', 'AS', 'CS', 'DA', 'DS', 'DT', 'IS', 'LO', 'LT', 'PN', 'SH', 'ST', 'TM', 'UI', 'UT']);
const LONG_VRS = new Set(['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT']);

/** Parses DICOM Part 10 Explicit VR Little Endian header elements up to pixel data. */
export function parseDicomPart10Metadata(buffer: Buffer): DicomStudyMetadata {
  const hasDicomPreamble =
    buffer.length >= 132 && buffer.subarray(128, 132).toString('ascii') === 'DICM';
  const meta: DicomStudyMetadata = { isDicomPreamble: hasDicomPreamble, isDicomP10: hasDicomPreamble, byteLength: buffer.length } as DicomStudyMetadata & { isDicomPreamble?: boolean };
  delete (meta as { isDicomPreamble?: boolean }).isDicomPreamble;

  if (!hasDicomPreamble) {
    return meta;
  }

  let offset = 132;
  let elementsParsed = 0;

  while (offset + 8 <= buffer.length && elementsParsed < 80) {
    const group = buffer.readUInt16LE(offset);
    const element = buffer.readUInt16LE(offset + 2);
    // Stop before binary PixelData (7FE0,0010)
    if (group === 0x7fe0 && element === 0x0010) break;

    const vr = buffer.subarray(offset + 4, offset + 6).toString('ascii');
    if (!/^[A-Z]{2}$/.test(vr)) break;

    let valueLength = 0;
    let valueOffset = offset + 8;
    if (LONG_VRS.has(vr)) {
      if (offset + 12 > buffer.length) break;
      valueLength = buffer.readUInt32LE(offset + 8);
      valueOffset = offset + 12;
    } else {
      valueLength = buffer.readUInt16LE(offset + 6);
    }

    if (valueLength === 0xffffffff || valueOffset + valueLength > buffer.length) break;

    const slice = buffer.subarray(valueOffset, valueOffset + valueLength);
    assignDicomTag(meta, group, element, vr, slice);

    offset = valueOffset + valueLength;
    elementsParsed += 1;
  }

  return meta;
}

function assignDicomTag(
  meta: DicomStudyMetadata,
  group: number,
  element: number,
  vr: string,
  val: Buffer,
): void {
  const tagKey = `${group.toString(16).padStart(4, '0')},${element.toString(16).padStart(4, '0')}`;
  const strVal = STRING_VRS.has(vr) ? val.toString('utf8').replace(/\0/g, '').trim() : '';

  if (tagKey === '0008,0060') meta.modality = strVal;
  else if (tagKey === '0010,0010') meta.patientName = strVal;
  else if (tagKey === '0020,000d') meta.studyInstanceUid = strVal;
  else if (tagKey === '0020,000e') meta.seriesInstanceUid = strVal;
  else if (tagKey === '0008,0018') meta.sopInstanceUid = strVal;
  else if (tagKey === '0028,0010' && val.length >= 2) meta.rows = val.readUInt16LE(0);
  else if (tagKey === '0028,0011' && val.length >= 2) meta.columns = val.readUInt16LE(0);
  else if (tagKey === '0028,0100' && val.length >= 2) meta.bitsAllocated = val.readUInt16LE(0);
}

/** Uploads a binary DICOM Part 10 study to Orthanc DICOMweb /instances when ORTHANC_URL is configured. */
export async function forwardDicomToOrthanc(buffer: Buffer): Promise<string | undefined> {
  const baseUrl = process.env.ORTHANC_URL;
  if (!baseUrl) return undefined;
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/instances`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/dicom' },
      body: new Uint8Array(buffer),
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { ParentStudy?: string; ID?: string };
    return data.ParentStudy || data.ID;
  } catch {
    return undefined;
  }
}
