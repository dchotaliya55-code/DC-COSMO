import { redirect } from 'next/navigation';
import { entries, owner } from '../server';
import Site from '../site';
import Studio from '../studio';

export const dynamic = 'force-dynamic';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { slug = [] } = await params;

  if (slug[0] === 'studio') {
    if (!(await owner())) {
      redirect('/login');
    }
    return <Studio initial={await entries(true)} />;
  }

  return (
    <Site
      initial={await entries()}
      path={slug}
      category={(await searchParams).category}
      today={new Date().toISOString().slice(0, 10)}
    />
  );
}
