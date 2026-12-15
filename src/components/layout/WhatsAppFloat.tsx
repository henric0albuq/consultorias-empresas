import { MessageCircle } from 'lucide-react'
import { contact } from '../../data/contact'

export function WhatsAppFloat() {
  return (
    <a className="whatsapp-float" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Solicite um diagnóstico inicial pelo WhatsApp">
      <MessageCircle size={25} aria-hidden="true" />
    </a>
  )
}
