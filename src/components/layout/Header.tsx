import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { contact } from '../../data/contact'

const links = [
  ['Serviços', '#servicos'],
  ['Abordagem', '#abordagem'],
  ['Preço', '#preco'],
  ['Sobre', '#sobre'],
  ['Contato', '#contato'],
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header-inner">
        <a className="brand" href="#inicio" aria-label="TRIA+, início">
          <img
            src="/logo.png"
            alt="TRIA+ Soluções Digitais"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
              event.currentTarget.nextElementSibling?.classList.add('is-visible')
            }}
          />
          <span className="brand-fallback">TRIA<span>+</span></span>
        </a>
        <nav className={open ? 'nav is-open' : 'nav'} aria-label="Navegação principal">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a className="button button--gold header-mobile-cta" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp
          </a>
        </nav>
        <a className="button button--gold header-cta" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
          Falar no WhatsApp
        </a>
        <button className="menu-toggle" type="button" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
