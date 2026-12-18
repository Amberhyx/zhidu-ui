import { useCallback, useMemo, useState } from 'react';
import { APPLIANCE_PRESETS, ApplianceKeyItem, AppliancePreset } from '../data/mockData';

export interface ApplianceController {
  readonly presets: readonly AppliancePreset[];
  readonly selectedAppliance: AppliancePreset;
  readonly selectedKey: ApplianceKeyItem;
  readonly selectAppliance: (id: string) => void;
  readonly selectKey: (keyId: string) => void;
  readonly resetPanel: () => void;
}

export function useAppliance(): ApplianceController {
  const [applianceId, setApplianceId] = useState(APPLIANCE_PRESETS[0].id);
  const [keyId, setKeyId] = useState(APPLIANCE_PRESETS[0].defaultKeyId);

  const selectedAppliance = useMemo(
    () => APPLIANCE_PRESETS.find((item) => item.id === applianceId) ?? APPLIANCE_PRESETS[0],
    [applianceId],
  );

  const selectedKey = useMemo(
    () =>
      selectedAppliance.keys.find((k) => k.id === keyId) ?? selectedAppliance.keys[0],
    [keyId, selectedAppliance],
  );

  const selectAppliance = useCallback((id: string) => {
    const found = APPLIANCE_PRESETS.find((item) => item.id === id);
    if (!found) return;
    setApplianceId(found.id);
    setKeyId(found.defaultKeyId);
  }, []);

  const selectKey = useCallback((nextKeyId: string) => {
    setKeyId(nextKeyId);
  }, []);

  const resetPanel = useCallback(() => {
    setKeyId(selectedAppliance.defaultKeyId);
  }, [selectedAppliance]);

  return {
    presets: APPLIANCE_PRESETS,
    selectedAppliance,
    selectedKey,
    selectAppliance,
    selectKey,
    resetPanel,
  };
}
