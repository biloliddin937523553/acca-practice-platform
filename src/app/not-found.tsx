import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="card empty-state">
      <h1>Page not found</h1>
      <p>The page you were looking for does not exist.</p>
      <Link href="/" className="btn btn-primary">
        <ArrowLeft size={17} aria-hidden="true" /> Back to dashboard
      </Link>
    </div>
  );
}
