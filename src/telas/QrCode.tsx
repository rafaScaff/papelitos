import { useMemo } from 'react';
import { encode } from 'uqr';

export function QrCode({ texto }: { texto: string }) {
  const { tamanho, desenho } = useMemo(() => {
    // A margem clara em volta faz parte do código: sem ela, algumas câmeras não leem.
    const { data, size } = encode(texto, { border: 3 });
    const pontos = data.flatMap((linha, y) =>
      linha.flatMap((cheio, x) => (cheio ? [`M${x} ${y}h1v1h-1z`] : [])),
    );
    return { tamanho: size, desenho: pontos.join('') };
  }, [texto]);
  return (
    <svg
      className="qr"
      role="img"
      aria-label="QR code da sala"
      viewBox={`0 0 ${tamanho} ${tamanho}`}
      shapeRendering="crispEdges"
    >
      <path d={desenho} fill="#16205B" />
    </svg>
  );
}
