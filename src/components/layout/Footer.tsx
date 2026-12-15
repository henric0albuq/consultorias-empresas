import { Instagram, Mail } from 'lucide-react'
import { contact } from '../../data/contact'
import { spreadsheetLandingUrl } from '../../data/links'
import { brandSignature } from '../../data/about'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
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
          <p>Consultoria empresarial para decisões mais estratégicas e uma gestão mais organizada.</p>
          <small>{brandSignature}</small>
        </div>
        <div>
          <h2>Navegue</h2>
          <a href="#servicos">Serviços</a>
          <a href="#abordagem">Abordagem</a>
          <a href="#preco">Preço</a>
          <a href="#sobre">Sobre</a>
        </div>
        <div>
          <h2>Contato</h2>
          <a href={contact.emailLink}><Mail size={16} />{contact.email}</a>
          <a href={contact.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={16} />{contact.instagramLabel}</a>
          <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">{contact.whatsappNumber}</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} TRIA+ Soluções Digitais</span>
        <a className="spreadsheet-link" href={spreadsheetLandingUrl} target="_blank" rel="noopener noreferrer">
          Conheça também nossas planilhas de gestão e financeiras
        </a>
      </div>
    </footer>
  )
}
