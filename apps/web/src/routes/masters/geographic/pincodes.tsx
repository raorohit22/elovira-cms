import { useMemo } from 'react';
import { DomainMasterCrudPage } from '@/features/masters/components/DomainMasterCrudPage';
import type { MasterFieldSchema } from '@/features/masters/components/MasterRecordFormModal';
import { useGeographicCities, useGeographicCountries } from '@/lib/hooks/use-geographic';

export default function PincodesMasterPage() {
  const { data: countries = [] } = useGeographicCountries();
  const { data: cities = [] } = useGeographicCities();

  const fields = useMemo<MasterFieldSchema[]>(() => {
    const countryOpts = countries.map((c) => ({ value: c.code, label: `${c.name} (${c.code})` }));
    const cityOpts = cities.map((ct) => ({ value: ct.name, label: `${ct.name}${ct.stateName ? ` — ${ct.stateName}` : ''}` }));
    return [
      { name: 'code', label: 'Pincode / ZIP', kind: 'text', required: true, uppercase: true, placeholder: 'e.g. 400001', colSpan: 1 },
      { name: 'areaName', label: 'Area / Locality', kind: 'text', required: true, placeholder: 'e.g. Fort Medical Zone', colSpan: 1 },
      {
        name: 'countryCode',
        label: 'Country',
        kind: countryOpts.length ? 'select' : 'text',
        required: true,
        uppercase: true,
        defaultValue: countryOpts[0]?.value || 'IN',
        options: countryOpts,
        colSpan: 1,
      },
      {
        name: 'cityName',
        label: 'City',
        kind: cityOpts.length ? 'select' : 'text',
        required: true,
        defaultValue: cityOpts[0]?.value || '',
        options: cityOpts,
        colSpan: 1,
      },
      { name: 'stateName', label: 'State / Province', kind: 'text', placeholder: 'e.g. Maharashtra', colSpan: 1 },
      { name: 'districtName', label: 'District', kind: 'text', placeholder: 'Optional district', colSpan: 1 },
      {
        name: 'status',
        label: 'Status',
        kind: 'select',
        defaultValue: 'Active',
        options: [
          { value: 'Active', label: 'Active' },
          { value: 'Inactive', label: 'Inactive' },
        ],
        colSpan: 2,
      },
    ];
  }, [countries, cities]);

  return (
    <DomainMasterCrudPage
      masterKey="pincodes"
      endpoint="/masters/domain/pincodes"
      title="Pincodes & Postal Areas"
      singularName="Pincode"
      categoryLabel="Geographic Masters"
      description="Postal catchment codes and service areas mapped to cities and states."
      fields={fields}
      displayColumns={[
        { key: 'code', title: 'Pincode', mono: true },
        { key: 'areaName', title: 'Area / Locality' },
        { key: 'cityName', title: 'City' },
        { key: 'stateName', title: 'State' },
        { key: 'countryCode', title: 'Country', mono: true },
      ]}
    />
  );
}
