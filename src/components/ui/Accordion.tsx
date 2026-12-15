import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [active, setActive] = useState<number | null>(null)
  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const open = active === index
        const panelId = `faq-panel-${index}`
        return (
          <article className={`faq-item ${open ? 'is-open' : ''}`} key={item.question}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setActive(open ? null : index)}
              >
                {item.question}
                <ChevronDown size={20} aria-hidden="true" />
              </button>
            </h3>
            <div className="faq-answer" id={panelId} hidden={!open}>
              <p>{item.answer}</p>
            </div>
          </article>
        )
      })}
    </div>
  )
}
