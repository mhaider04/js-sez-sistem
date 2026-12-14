import TabPadanan from '@/components/TabPadanan';

export default function LayoutPadanan({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TabPadanan />
      {children}
    </>
  );
}
