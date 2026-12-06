import { redirect } from 'next/navigation';
import { entries, owner } from '../server';
import StudioAuth from '../studio-auth';
import { isAuthConfigured } from '../studio-session';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await owner()) {
    redirect('/studio');
  }

  const publicEntries = await entries();
  return (
    <StudioAuth
      branding={publicEntries.find((x) => x.kind === 'branding')}
      configured={isAuthConfigured()}
    />
  );
}
