import { Image } from 'react-native';
import React, { useState, useEffect } from 'react';
import { SvgProps } from 'react-native-svg';
import DefaultTokenSvg from '@assets/tokens/other.svg';

const failedCache: Record<string, boolean> = {};

const FallbackImage = ({
  source,
  fallbackSvg: FallbackSvg,
  style,
}: {
  source: { uri: string };
  fallbackSvg?: React.FC<SvgProps>;
  style?: any;
}) => {
  const uri = source?.uri || '';
  const [error, setError] = useState(failedCache[uri] || false);

  useEffect(() => {
    if (!failedCache[uri]) setError(false);
  }, [uri]);

  const handleError = () => {
    if (uri) failedCache[uri] = true;
    setError(true);
  };

  if (error) {
    return FallbackSvg ? (
      <FallbackSvg width={style.width} height={style.height} />
    ) : (
      <DefaultTokenSvg width={style.width} height={style.height} />
    );
  }

  return <Image source={source} style={style} onError={handleError} />;
};

export default FallbackImage;