import {useEffect, useState} from 'react';

import {fetchWorkshopAsset} from '@site/src/lib/workshops';

export default function PrivateWorkshopImage({hackadminBase, src, alt, onOpen}: {hackadminBase: string; src: string; alt: string; onOpen?: (value: string) => void}): React.ReactNode {
  const [objectURL, setObjectURL] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let createdURL = '';
    void fetchWorkshopAsset(hackadminBase, src, controller.signal)
      .then((value) => {
        if (!active) {
          URL.revokeObjectURL(value);
          return;
        }
        createdURL = value;
        setObjectURL(value);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      controller.abort();
      if (createdURL) URL.revokeObjectURL(createdURL);
    };
  }, [hackadminBase, src]);
  if (!objectURL) return <span className="hs-workshop-image-placeholder" aria-label="正在加载图片" />;
  return <button type="button" className="hs-workshop-image-button" onClick={() => onOpen?.(objectURL)}><img src={objectURL} alt={alt} /></button>;
}
