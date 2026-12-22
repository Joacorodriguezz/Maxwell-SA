import Link from 'next/link';
import { Logo } from './Logo';
import { Menu } from './Menu';

export function Cabecera() {
  return <header className="cabecera"><Link href="/" aria-label="Maxwell S.A., inicio"><span className="logo-color"><Logo width={148} decorative /></span><span className="logo-claro"><Logo width={148} tone="negativo" animate="intro" decorative /></span></Link><Menu /></header>;
}
