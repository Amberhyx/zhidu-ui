import { useCallback, useState } from 'react';
import { INITIAL_PHONE_CHECKS, PhoneAidCheck } from '../data/mockData';

export interface PhoneAidController {
  readonly checks: readonly PhoneAidCheck[];
  readonly lastCheckedNote: string;
  readonly recheck: () => void;
}

export function usePhoneAid(): PhoneAidController {
  const [checks] = useState<readonly PhoneAidCheck[]>(INITIAL_PHONE_CHECKS);
  const [lastCheckedNote, setLastCheckedNote] = useState('渡伯只帮您看状态，设置由您自己调');

  const recheck = useCallback(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setLastCheckedNote(`已于 ${hh}:${mm} 重新核对本机状态，设置仍由您自己调`);
  }, []);

  return { checks, lastCheckedNote, recheck };
}
