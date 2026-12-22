import Image from "next/image";
import Link from "next/link";
import { ArrowIcon, ArrowUpRight } from "@/components/icons";
import { FaqJsonLd } from "@/components/json-ld";
import { WavysThreeMark } from "@/components/wavys-three-mark";
import { StudioMotion } from "@/components/studio-motion";
import { CASES, CLIENT_LOGOS } from "@/lib/content";
import { MENU_PRODUCT_HREF } from "@/lib/carta-oferta";
import { radarIssues } from "@/lib/radar-issues";
import { BOOKING_HREF, CONTACT_EMAIL, CONTACT_EMAIL_HREF } from "@/lib/site";

import { ConnectedSolution } from "@/components/connected-solution";
import { ContactForm } from "@/components/contact-form";
import { SystemPreview } from "@/components/system-preview";

const systems = [
  {
    name: "JLH Corredores de Seguros",
    category: "IA por voz",
    image: "/images/studio/jlh-jev.png",
    alt: "JEV, asistente de voz de JLH con opciones para armar una propuesta o revisar un expediente",
    body: "Desarrollamos un prototipo de JEV, un asistente de IA que permite a los asesores consultar expedientes y preparar propuestas por voz.",
  },
  {
    name: "Ascendia Consultores",
    category: "Gestión de proyectos",
    image: "/images/studio/ascendia.png",
    alt: "Panel de Ascendia con gastos mensuales, facturas pendientes y estado de cada proyecto",
    body: "Creamos un panel donde el equipo consulta los proyectos en marcha, compara los gastos de cada mes y localiza las facturas pendientes de pago.",
  },
];
const featuredLogos = [CLIENT_LOGOS[3], CLIENT_LOGOS[6], CLIENT_LOGOS[0], CLIENT_LOGOS[2], CLIENT_LOGOS[1]];
const homeFaqs = [
  {
    q: "¿Por qué proceso conviene empezar?",
    a: "Busca una tarea frecuente que retrase la atención o exija copiar datos entre sistemas. Podemos empezar con una muestra de consultas o documentos y comparar el tiempo que lleva resolverlos con y sin el agente.",
  },
  {
    q: "¿Qué pasa si la IA necesita ayuda?",
    a: "Acordamos qué puede resolver sola y cuándo debe pedir una revisión. Por ejemplo, puede preparar una cotización y dejar que un asesor confirme el precio antes de enviarla.",
  },
  {
    q: "¿Pueden trabajar con los sistemas que ya usamos?",
    a: "Sí. Revisamos cómo se conectan tu CRM, WhatsApp y tus sistemas internos. Con eso definimos qué datos puede consultar el agente y dónde debe registrar cada acción.",
  },
  {
    q: "¿Qué necesitan para cotizar?",
    a: "Cuéntanos qué tarea quieres mejorar, quién la hace y qué herramientas utiliza. Con eso podemos definir el alcance de una primera prueba y estimar la inversión.",
  },
];
const stages = [
  { title: "Diagnóstico", body: "Elegimos una tarea repetitiva y medimos cuánto tarda hoy tu equipo en resolverla.", result: "Objetivo y punto de partida" },
  { title: "Prueba", body: "Probamos el agente con ejemplos de tu operación, incluidos los casos en que debe pedir ayuda.", result: "Prototipo para tu equipo" },
  { title: "Integración", body: "Conectamos tus herramientas y definimos qué acciones necesitan aprobación.", result: "Permisos y reglas de revisión" },
  { title: "Seguimiento", body: "Revisamos los tiempos de respuesta y los casos que requirieron correcciones para ajustar el agente.", result: "Resultados y próximos ajustes" },
];

export function StudioHome() {
  return (
    <StudioMotion>
      <FaqJsonLd items={homeFaqs} />
      <section className="studio-hero studio-container" aria-labelledby="studio-title">
        <div className="studio-hero-meta">
          <p className="studio-eyebrow"><span className="studio-status" />Inteligencia artificial para empresas</p>
        </div>

        <div className="studio-hero-main">
          <div className="studio-hero-copy">
            <h1 id="studio-title"><span className="studio-hero-line"><span>Tecnología para</span></span><span className="studio-hero-line"><span>una operación</span></span><span className="studio-hero-line studio-hero-line--accent"><span>más inteligente.</span></span></h1>
            <p className="studio-hero-description">Creamos agentes de IA que atienden consultas por WhatsApp, leen documentos y actualizan tu CRM. Tu equipo decide qué acciones requieren su aprobación.</p>
            <div className="studio-hero-actions">
              <a className="studio-button" href="#contacto">Quiero que me contacten <ArrowUpRight className="h-5 w-5" /></a>
              <a href="#proyectos" className="studio-text-link">Ver sistemas <span aria-hidden>↓</span></a>
            </div>
          </div>
          <div className="studio-solution-wrap"><WavysThreeMark /></div>
        </div>

        <div className="studio-hero-bottom">
          <div className="studio-hero-principles"><span>Agentes de IA</span><span>Automatización de procesos</span><span>Software a medida</span></div>
          <a href="#proyectos" className="studio-scroll-link"><span>Lo que hacemos, en acción</span><span aria-hidden>↓</span></a>
        </div>
      </section>

      <section className="studio-clients studio-container" aria-label="Marcas con las que hemos trabajado">
        <p>EMPRESAS CON LAS QUE HEMOS TRABAJADO</p>
        <ul>
          {featuredLogos.map((logo) => (
            <li key={logo.name}>
              <a href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={`Visitar ${logo.name}`}>
                {logo.name === "Inmobiliaria Fabre" ? <span className="studio-client-wordmark">FABRE<small>INMOBILIARIA</small></span> : <Image src={logo.src} alt={logo.name} width={160} height={56} className="studio-client-logo" />}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="proyectos" className="studio-work studio-container" aria-labelledby="work-title">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">01 / Experiencia</p>
            <h2 id="work-title">Software a medida para<br /><span>JLH y Ascendia.</span></h2>
          </div>
          <Link href="/trabajo" className="studio-text-link">Más proyectos <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
        <div className="systems">
          {systems.map(system => (
            <article key={system.name}>
              <SystemPreview src={system.image} alt={system.alt} name={system.name} />
              <div className="studio-project-meta"><h3>{system.name}</h3><span>{system.category}</span></div>
              <p>{system.body}</p>
            </article>
          ))}
        </div>
        <div className="more-work">
          {[CASES[2], CASES[0], CASES[4]].map(project => (
            <Link href={`/trabajo/${project.slug}`} key={project.slug}>
              <Image width={80} height={50} alt="" src={project.image} />
              {project.client} <ArrowUpRight className="h-4 w-4" />
            </Link>
          ))}
        </div>
      </section>

      <section id="contacto" className="studio-partner" aria-labelledby="lead-title">
        <div className="studio-container studio-partner-inner lead-section">
          <div>
            <p className="studio-eyebrow"><span className="studio-status" />Contacto directo</p>
            <h2 id="lead-title">¿Dónde pierde tiempo <span>tu equipo?</span></h2>
            <p>Déjanos tu WhatsApp o correo. Te escribiremos para identificar qué proceso conviene automatizar primero.</p>
            <a href={BOOKING_HREF} target="_blank" rel="noopener noreferrer" data-cal-click className="studio-text-link">
              Prefiero agendar una llamada <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          <ContactForm />
        </div>
      </section>

      <section id="capacidades" className="studio-services studio-container ai-examples" aria-labelledby="services-title">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">02 / IA en tu empresa</p>
            <h2 id="services-title">¿Qué puede hacer <span>un agente de IA?</span></h2>
            <p>Elige un área y sigue el recorrido de una solicitud, desde el primer mensaje hasta que llega a la persona indicada.</p>
            <a href="#contacto" className="studio-text-link">Consultar por mi proceso <ArrowUpRight className="h-4 w-4" /></a>
          </div>
        </div>
        <ConnectedSolution />
      </section>

      <section className="studio-process studio-container" aria-labelledby="process-title">
        <div className="studio-section-heading"><div><p className="studio-eyebrow">03 / Método de trabajo</p><h2 id="process-title">De la primera prueba<br /><span>al trabajo diario.</span></h2></div><Link href="/proceso" className="studio-text-link">Conoce el proceso <ArrowUpRight className="h-4 w-4" /></Link></div>
        <div className="studio-process-progress" aria-hidden="true"><span data-process-progress /></div>
        <ol className="studio-process-grid">{stages.map((step, index) => (
          <li key={step.title}>
            <span className="studio-process-number">0{index + 1}<span aria-hidden>↗</span></span>
            <h3>{step.title}</h3><p>{step.body}</p><span className="studio-process-deliverable">{step.result}</span>
          </li>
        ))}</ol>
        <div className="studio-investment"><p>Primero entendemos el proyecto.<br /><strong>Después, una propuesta con alcance e inversión claros.</strong></p><Link href="/inversion" className="studio-text-link">Cómo cotizamos <ArrowUpRight className="h-4 w-4" /></Link></div>
      </section>

      <section className="studio-menu studio-container" aria-label="Wavys Menu para restaurantes">
        <div className="studio-menu-label"><span className="studio-status" />También construimos productos propios</div>
        <div><h2>Wavys Menu</h2><p>Una carta digital que sigue el ritmo de tu restaurante.</p></div>
        <div className="studio-menu-links"><a href={MENU_PRODUCT_HREF} target="_blank" rel="noopener noreferrer" className="studio-text-link">Conocer el producto <ArrowUpRight className="h-4 w-4" /></a><Link href="/carta-digital" className="studio-text-link studio-menu-secondary">Ver carta digital <ArrowUpRight className="h-4 w-4" /></Link></div>
      </section>

      <section className="studio-radar studio-container" aria-labelledby="radar-title">
        <div className="studio-section-heading"><div><p className="studio-eyebrow">04 / Radar por Wavys</p><h2 id="radar-title">IA y tecnología<br /><span>para empresas.</span></h2></div><Link href="/blog" className="studio-text-link">Todas las ediciones <ArrowUpRight className="h-4 w-4" /></Link></div>
        <div className="studio-radar-grid">{radarIssues.slice(0, 3).map((issue) => (<Link href={`/blog/${issue.slug}`} key={issue.slug} className="studio-issue"><div className="studio-issue-cover"><Image src={issue.cover} alt={`Portada de Radar ${issue.weekLabel}`} fill sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 400px" /><span className="studio-issue-open"><ArrowUpRight className="h-5 w-5" /></span></div><p className="studio-issue-meta">Radar N°{issue.number} <span>{new Date(`${issue.publishedAt.slice(0, 10)}T12:00:00Z`).toLocaleDateString("es", { month: "short", day: "numeric", timeZone: "UTC" })}</span></p><h3>{issue.title}</h3></Link>))}</div>
      </section>

      <section className="studio-faq studio-container" aria-labelledby="faq-title">
        <div><p className="studio-eyebrow">Antes de empezar</p><h2 id="faq-title">Preguntas frecuentes.</h2><p>Conversemos sobre el alcance<br /><a href={CONTACT_EMAIL_HREF}>de tu próximo proyecto <span aria-hidden>↗</span></a></p></div>
        <div className="studio-faq-list">{homeFaqs.map((item) => (<details key={item.q}><summary>{item.q}<span aria-hidden="true">+</span></summary><p>{item.a}</p></details>))}</div>
      </section>

      <section className="studio-contact studio-container" aria-labelledby="contact-title">
        <p className="studio-eyebrow"><span className="studio-status" />Empecemos con una conversación</p>
        <div className="studio-contact-heading"><h2 id="contact-title">Hablemos de<br /><span>tu operación.</span></h2><a href={BOOKING_HREF} target="_blank" rel="noopener noreferrer" data-cal-click aria-label="Agendar una llamada para hablar de tu proyecto" className="studio-contact-arrow"><ArrowUpRight className="h-16 w-16" /></a></div>
        <div className="studio-contact-bottom"><p>Déjanos tus datos o agenda una llamada de 30 minutos.</p><div><a className="studio-button" href="#contacto">Quiero que me contacten <ArrowUpRight className="h-5 w-5" /></a><a href={CONTACT_EMAIL_HREF} className="studio-contact-email">{CONTACT_EMAIL}<ArrowIcon className="h-4 w-4" /></a></div></div>
      </section>
    </StudioMotion>
  );
}
