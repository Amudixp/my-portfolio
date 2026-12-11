import { profile } from '../../data/profile';

export const Footer = () => (
  <footer className="border-t border-subtle bg-page-light px-5 py-[30px] text-center max-lg:pb-[104px]">
    <p className="text-sm text-muted">
      Designed &amp; Built by <span className="font-medium text-accent">{profile.name}</span>
    </p>
    <p className="mt-2.5 text-xs text-muted">© {new Date().getFullYear()} All Rights Reserved.</p>
  </footer>
);
