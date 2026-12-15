import { lazy, Suspense, useEffect, useRef } from 'react'
import {
  ArrowDown, ArrowRight, Check, ChevronRight, Compass, LineChart,
  MessageCircle, ShieldCheck, Sparkles,
} from 'lucide-react'
import { Button } from './components/ui/Button'
import { TiltCard } from './components/ui/TiltCard'
import { Accordion } from './components/ui/Accordion'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { WhatsAppFloat } from './components/layout/WhatsAppFloat'
import { contact } from './data/contact'
import { services, pillars } from './data/services'
import { pricing } from './data/pricing'
import { steps } from './data/steps'
import { faq } from './data/faq'
import {
  biography, expertise, biographyClosing, biographyHighlight, biographyContact, brandSignature,
  formacao, certificacoes, depoimentos,
} from './data/about'
import { gsap, ScrollTrigger, SplitText } from './lib/gsap'
import { useReducedMotion } from './hooks/useReducedMotion'

const Scene3D = lazy(() => import('./components/three/Scene3D'))
const DartTarget3D = lazy(() => import('./components/three/scenes/DartTarget3D'))

function Scene({ variant }: { variant: 'hero' | 'dashboard' }) {
  return (
    <Suspense fallback={<div className={`scene-placeholder scene-placeholder--${variant}`} aria-hidden="true" />}>
      <Scene3D variant={variant} />
    </Suspense>
  )
}

function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const context = gsap.context(() => {
      const media = gsap.matchMedia()
      media.add({
        reduce: '(prefers-reduced-motion: reduce)',
        desktop: '(min-width: 769px)',
        mobile: '(max-width: 768px)',
      }, (matchContext) => {
        const conditions = matchContext.conditions as { reduce: boolean; desktop: boolean; mobile: boolean }
        if (conditions.reduce) {
          gsap.set('.reveal, .service-card, .step-item', { clearProps: 'all' })
          return
        }

        const splits: SplitText[] = []
        root.querySelectorAll<HTMLElement>('[data-split]').forEach((heading) => {
          const split = new SplitText(heading, { type: 'lines', linesClass: 'split-line' })
          splits.push(split)
          gsap.from(split.lines, {
            yPercent: 105,
            rotate: 2,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: { trigger: heading, start: 'top 80%', once: true },
          })
        })

        gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
          gsap.from(element, {
            y: 28,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          })
        })

        ScrollTrigger.batch('.service-card', {
          start: 'top 88%',
          once: true,
          onEnter: (elements) => gsap.from(elements, {
            y: 34,
            opacity: 0,
            stagger: 0.1,
            duration: 0.65,
            ease: 'power3.out',
          }),
        })

        gsap.to('.process-progress', {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.process-list', start: 'top 70%', end: 'bottom 60%', scrub: true },
        })

        const counters = gsap.utils.toArray<HTMLElement>('[data-count]')
        counters.forEach((element) => {
          const end = Number(element.dataset.count)
          const value = { current: 0 }
          gsap.to(value, {
            current: end,
            duration: 1.4,
            ease: 'power2.out',
            snap: { current: 1 },
            scrollTrigger: { trigger: element, start: 'top 85%', once: true },
            onUpdate: () => { element.textContent = String(value.current).padStart(2, '0') },
          })
        })
        return () => splits.forEach((split) => split.revert())
      })
      return () => media.revert()
    }, root)

    return () => context.revert()
  }, [])

  return (
    <div ref={rootRef}>
      <Header />
      <main>
        <section className="hero section-dark" id="inicio">
          <div className="hero-orb hero-orb--one" aria-hidden="true" />
          <div className="hero-orb hero-orb--two" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow eyebrow--light"><span className="eyebrow-dot" />CONSULTORIA EMPRESARIAL</span>
              <h1 data-split>Sua empresa pode crescer com mais estratégia, organização e segurança.</h1>
              <p className="hero-subtitle">Consultoria empresarial para transformar desafios em oportunidades de crescimento.</p>
              <p className="hero-description">
                Auxiliamos as empresas a compreender melhor seus negócios, identificar oportunidades, corrigir problemas de gestão e tomar decisões mais estratégicas. Por meio de diagnósticos empresariais, planejamento estratégico e ferramentas de gestão, desenvolvemos soluções práticas e personalizadas para fortalecer os resultados, aumentar a competitividade e promover o crescimento sustentável do seu negócio.
              </p>
              <div className="hero-actions">
                <Button href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" withIcon>Solicite um diagnóstico inicial</Button>
                <a className="button button--outline" href="#servicos">Ver serviços <ArrowDown size={17} /></a>
              </div>
              <div className="hero-trust"><span className="trust-line" /> Clareza para decidir. Estratégia para avançar.</div>
            </div>
            <div className="hero-visual">
              <div className="hero-visual-label"><span>ESTRATÉGIA</span><span>GESTÃO</span><span>CRESCIMENTO</span></div>
              <Scene variant="hero" />
              <div className="hero-visual-caption"><span className="caption-dot" /> Crescimento com direção</div>
            </div>
          </div>
          <a className="scroll-cue" href="#pilares" aria-label="Rolar para conhecer os pilares"><span>Deslize para explorar</span><ArrowDown size={15} /></a>
        </section>

        <section className="pillars section-white" id="pilares" aria-label="Pilares da consultoria">
          <div className="container pillars-grid">
            {pillars.map((pillar, index) => {
              const icons = [Compass, LineChart, ShieldCheck, Sparkles]
              const Icon = icons[index]
              return <div className="pillar-item" key={pillar}><span className="pillar-icon"><Icon size={22} /></span><span>{pillar}</span></div>
            })}
          </div>
        </section>

        <section className="section section-soft" id="servicos">
          <div className="container">
            <div className="section-heading reveal">
              <span className="eyebrow">SOLUÇÕES PARA O SEU NEGÓCIO</span>
              <h2 data-split>Gestão mais clara começa com escolhas bem direcionadas.</h2>
              <p>Frentes de consultoria para compreender seu negócio, estruturar prioridades e apoiar decisões.</p>
            </div>
            <div className="services-grid">
              {services.map(({ title, description, icon: Icon }, index) => (
                <TiltCard key={title} className="service-card">
                  <div className="service-card__top"><span className="service-icon"><Icon size={23} /></span><span className="service-number">0{index + 1}</span></div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <a href="#preco" className="card-link" aria-label={`Conheça o valor para ${title}`}>Saiba mais <ArrowRight size={16} /></a>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-white" id="abordagem">
          <div className="container approach-grid">
            <div className="approach-copy reveal">
              <span className="eyebrow">NOSSA ABORDAGEM</span>
              <h2 data-split>Consultoria alinhada à realidade do seu negócio</h2>
              <p>Cada empresa possui desafios, objetivos e necessidades específicas. Por isso, nossas soluções são personalizadas, considerando o porte do negócio, seu mercado de atuação e seus recursos disponíveis.</p>
              <p>Nosso trabalho combina visão estratégica, análise empresarial e orientação prática para ajudar você a tomar decisões com mais clareza, organizar a gestão e direcionar esforços para o que realmente importa.</p>
              <p className="approach-highlight">Sua empresa não precisa crescer no improviso. Precisa de estratégia, planejamento e decisões bem fundamentadas.</p>
            </div>
            <aside className="next-step-card reveal">
              <span className="eyebrow eyebrow--light">PRÓXIMO PASSO</span>
              <div className="next-step-icon"><MessageCircle size={25} /></div>
              <h3>Vamos desenvolver o próximo passo do seu negócio?</h3>
              <p>Entre em contato e descubra como a consultoria empresarial pode ajudar sua empresa a superar desafios, aproveitar oportunidades e alcançar melhores resultados.</p>
              <Button href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" withIcon>Solicite um diagnóstico inicial</Button>
              <span className="next-step-foot">Uma conversa para entender o seu momento.</span>
            </aside>
          </div>
        </section>

        <section className="section section-alt process-section" id="processo">
          <div className="container">
            <div className="section-heading reveal">
              <span className="eyebrow">COMO FUNCIONA</span>
              <h2 data-split>Um caminho construído junto com você.</h2>
              <p>Etapas flexíveis, organizadas de acordo com o contexto e as prioridades da sua empresa.</p>
            </div>
            <div className="process-list">
              <div className="process-track" aria-hidden="true"><span className="process-progress" /></div>
              {steps.map((step, index) => (
                <article className="step-item reveal" key={step.title}>
                  <span className="step-marker">{String(index + 1).padStart(2, '0')}</span>
                  <div><span className="step-label">ETAPA {index + 1}</span><h3>{step.title}</h3><p>{step.description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-white pricing-section" id="preco">
          <div className="container pricing-layout">
            <div className="pricing-intro reveal">
              <span className="eyebrow">INVESTIMENTO</span>
              <h2 data-split>Um próximo passo claro para a gestão da sua empresa.</h2>
              <p>Converse com a gente sobre as necessidades do seu negócio e conheça como podemos trabalhar juntos.</p>
              <div className="pricing-note"><Check size={18} /><span>Atendimento alinhado aos objetivos e ao contexto da sua empresa.</span></div>
            </div>
            <div className="pricing-frame reveal">
              <TiltCard className="pricing-card">
                <span className="eyebrow">{pricing.eyebrow}</span>
                <h3>{pricing.title}</h3>
                <div className="price"><strong>{pricing.amount}</strong><span>{pricing.unit}</span></div>
                <ul>
                  {pricing.items.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}
                </ul>
                <p className="pricing-card-note">{pricing.note}</p>
                <Button href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" withIcon>Solicitar orçamento</Button>
              </TiltCard>
            </div>
          </div>
        </section>

        <section className="section section-soft about-section" id="sobre">
          <div className="about-section-bg" aria-hidden="true">
            <img src="/celular-mesa.jpeg" alt="" width="3024" height="4032" loading="lazy" decoding="async" />
          </div>
          <div className="container about-grid">
            <div className="portrait-frame">
              <div className="portrait-image"><img src="/sentado-sorrindo.jpeg" alt="Kayo Matias, consultor empresarial" /></div>
              <span className="since-badge"><span /> Atuando desde 2015</span>
              <div className="portrait-caption"><span>KM</span><span>Kayo Matias<br /><small>Consultoria Empresarial</small></span></div>
            </div>
            <div className="about-copy">
              <span className="eyebrow">QUEM SOU EU</span>
              <h2 data-split>Kayo Matias</h2>
              <p className="about-subtitle">Consultor Empresarial | GRUPO TRIA</p>
              {biography.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <div className="expertise-list">
                {expertise.map((item) => (
                  <div className="expertise-item" key={item.title}>
                    <span className="expertise-emoji" aria-hidden="true">{item.emoji}</span>
                    <p><strong>{item.title}</strong> <span>({item.detail})</span></p>
                  </div>
                ))}
              </div>
              <p>{biographyClosing}</p>
              <p className="about-highlight">{biographyHighlight}</p>
              <p>{biographyContact}</p>
              <p className="brand-signature">{brandSignature}</p>
              <Button href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" withIcon>Falar com o Kayo no WhatsApp</Button>
              {formacao.length + certificacoes.length + depoimentos.length > 0 && <div className="verified-details" />}
            </div>
          </div>
        </section>

        <section className="section section-white dashboard-section" id="dados">
          <div className="container dashboard-grid">
            <div className="dashboard-copy reveal">
              <span className="eyebrow">VISÃO ESTRATÉGICA</span>
              <h2 data-split>Decisões com base em dados</h2>
              <p>Organizar informações ajuda a enxergar o negócio por diferentes perspectivas e a direcionar melhor as próximas decisões.</p>
              <div className="kpi-grid">
                <div className="kpi-card"><strong data-count="4">04</strong><span>etapas do processo</span><small>exemplo ilustrativo</small></div>
                <div className="kpi-card"><strong data-count="6">06</strong><span>frentes de atuação</span><small>exemplo ilustrativo</small></div>
                <div className="kpi-card"><strong data-count="1">01</strong><span>plano personalizado</span><small>exemplo ilustrativo</small></div>
              </div>
            </div>
            <div className="dashboard-visual reveal">
              <Suspense fallback={<div className="dart-target-placeholder" aria-hidden="true" />}>
                <DartTarget3D />
              </Suspense>
            </div>
          </div>
        </section>

        <section className="section section-soft faq-section" id="faq">
          <div className="container faq-layout">
            <div className="faq-intro reveal">
              <span className="eyebrow">DÚVIDAS FREQUENTES</span>
              <h2 data-split>O que você precisa saber antes de começar.</h2>
              <p>Se sua dúvida não estiver aqui, fale com a gente pelo WhatsApp.</p>
              <a className="text-link" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">Fale com a equipe <ChevronRight size={17} /></a>
            </div>
            <div className="reveal"><Accordion items={faq} /></div>
          </div>
        </section>

        <section className="final-cta section-dark" id="contato">
          <div className="cta-shape cta-shape--one" aria-hidden="true" />
          <div className="cta-shape cta-shape--two" aria-hidden="true" />
          <div className="container final-cta-inner reveal">
            <span className="eyebrow eyebrow--light">PRONTO PARA AVANÇAR?</span>
            <h2 data-split>Sua empresa não precisa crescer no improviso.</h2>
            <p>Converse com Kayo Matias e descubra como a consultoria pode apoiar as decisões do seu negócio.</p>
            <div className="final-actions">
              <Button href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" withIcon>Solicite um diagnóstico inicial</Button>
              <a className="button button--outline" href={contact.emailLink}><MessageCircle size={17} />Enviar um e-mail</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
      <a className="sr-only" href="#inicio">Voltar ao início</a>
      {reduceMotion && <span className="sr-only">Animações reduzidas conforme as preferências do sistema.</span>}
    </div>
  )
}

export default App
