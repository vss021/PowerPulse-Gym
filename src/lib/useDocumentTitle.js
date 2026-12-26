import { useEffect } from 'react';

const SITE = 'PowerPulse Gym';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE;
    return () => {
      document.title = SITE;
    };
  }, [title]);
}
