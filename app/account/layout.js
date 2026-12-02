import { redirect } from 'next/navigation';
import { authorize } from '../../lib/authorization.js';
import '../students/students.css';

export const metadata = {
  title: 'My account | Instituto Privado Salvador Moncada',
  description:
    'View your account details, update your name, and change your password.',
  openGraph: {
    title: 'My account | Instituto Privado Salvador Moncada',
    description:
      'View your account details, update your name, and change your password.',
  },
};

export default async function AccountLayout({ children }) {
  const access = await authorize(['admin', 'staff', 'teacher']);
  if (access.response) redirect('/login');
  return children;
}
