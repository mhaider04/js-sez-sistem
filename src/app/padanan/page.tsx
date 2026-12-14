import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Platform Padanan PKS–MNC JS-SEZ',
  description: 'Prototaip Fasa 1 platform padanan pembekal tempatan (PKS) dengan MNC di JS-SEZ. Pentadbir: BPENJ.',
};

export default function Padanan() {
  return (
    <iframe
      src="/padanan-app.html"
      title="Platform Padanan PKS–MNC JS-SEZ"
      className="block w-full border-0"
      style={{ height: 'calc(100dvh - 3.5rem)' }}
    />
  );
}
