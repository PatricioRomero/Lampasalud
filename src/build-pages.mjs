/**
 * Generador del sitio Lampa Salud
 * - Reescribe index.html con head SEO completo y nav/footer compartidos
 * - Genera páginas por servicio (Fase 2) con keywords locales
 * - Genera robots.txt y sitemap.xml
 *
 * Uso: node src/build-pages.mjs
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SITE = 'https://lampasalud.cl';
const WA = 'https://wa.me/56999187629';               // WhatsApp — SOLO mensajes
const TEL_WA = '+56 9 99 18 76 29';                   // WhatsApp (solo mensajes)
const TEL1 = '+56 9 7166 6300';                       // Consultas y solicitudes de hora
const TEL2 = '+56 9 3720 8144';                       // Consultas y solicitudes de hora
const TEL = TEL1;                                     // teléfono principal del negocio
const CONTACTOS = `Teléfonos ${TEL1} o ${TEL2} · WhatsApp ${TEL_WA} (solo mensajes)`;
const EMAIL = 'centromedicolampasalud@gmail.com';
/* Datos del centro, centralizados: para corregirlos, cambiar solo aquí.
   Dirección confirmada. */
const CENTRO_COMERCIAL = 'Strip Center Lampa';
const DIRECCION = `Av. Barros Luco 1980, Local 1, ${CENTRO_COMERCIAL}`;
const HORARIO_CORTO = 'Lun a Jue 8:30-17:30 · Vie 8:30-15:30 · Sáb 8:30-12:30';
const HORARIO_LARGO = 'lunes a jueves de 08:30 a 17:30, viernes de 08:30 a 15:30 y sábado de 08:30 a 12:30';
const LATITUD = -33.283926;
const LONGITUD = -70.8726991;
const MAPS = `https://maps.google.com/maps?q=${LATITUD},${LONGITUD}&amp;z=17&amp;hl=es&amp;output=embed`;
const MAPS_ENLACE = `https://www.google.com/maps/search/?api=1&query=${LATITUD},${LONGITUD}`;
const GA_ID = 'G-LSG4TNYGV'; // propiedad GA4 de Lampa Salud (nunca estuvo instalada en el sitio)
/* Metricool: script de seguimiento de la web (be.js). Se inserta sin modificar,
   tal como lo entrega Metricool en "Conexión con la Web". El hash identifica la marca. */
const METRICOOL_HASH = 'b184ae01373670a38f610c7845b9f9ee';
const METRICOOL = `
    <!-- Metricool — seguimiento de la web (be.js) -->
    <script>function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"${METRICOOL_HASH}"})});</script>`;

const waLink = (t = 'Hola, quisiera agendar una hora en Lampa Salud.') => `${WA}?text=${encodeURIComponent(t)}`;

/* Scripts originales del sitio (AOS, menú móvil, formulario de contacto y asistente).
   Se conservan tal cual para no perder funcionalidad. */
const SCRIPTS = `
    <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
    <script>
        AOS.init({ once: true, offset: 50, duration: 800 });
        const btn = document.getElementById('mobile-menu-btn');
        const menu = document.getElementById('mobile-menu');
        if (btn && menu) {
            btn.addEventListener('click', () => { menu.classList.toggle('hidden'); });
            menu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => { menu.classList.add('hidden'); });
            });
        }

        // El formulario envía el correo por FormSubmit y abre WhatsApp como respaldo inmediato.
        const contactForm = document.querySelector('[data-contact-form]');
        if (contactForm) {
            contactForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const submitButton = contactForm.querySelector('[data-submit-button]');
                const status = contactForm.querySelector('[data-form-status]');
                const formData = new FormData(contactForm);
                const name = formData.get('Nombre')?.toString().trim() || '';
                const phone = formData.get('Telefono')?.toString().trim() || '';
                const service = formData.get('Servicio')?.toString().trim() || 'Consulta general';
                const message = formData.get('Mensaje')?.toString().trim() || '';
                const whatsappText = [
                    'Hola, quiero hacer una solicitud en Lampa Salud.',
                    \`Nombre: \${name}\`,
                    \`Teléfono: \${phone}\`,
                    \`Servicio: \${service}\`,
                    message ? \`Mensaje: \${message}\` : ''
                ].filter(Boolean).join('\\n');
                const whatsappUrl = \`https://wa.me/56999187629?text=\${encodeURIComponent(whatsappText)}\`;

                // Abrir WhatsApp dentro del gesto del usuario evita bloqueos del navegador.
                window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
                submitButton.disabled = true;
                submitButton.classList.add('opacity-60', 'cursor-wait');
                submitButton.textContent = 'Enviando...';
                status.className = 'hidden text-sm font-semibold rounded-xl px-4 py-3';

                try {
                    const response = await fetch(contactForm.action, {
                        method: 'POST',
                        body: formData,
                        headers: { Accept: 'application/json' }
                    });
                    if (!response.ok) throw new Error('FormSubmit respondió con error');
                    status.textContent = 'Solicitud enviada. WhatsApp también fue abierto para continuar la atención.';
                    status.className = 'text-sm font-semibold rounded-xl px-4 py-3 bg-green-100 text-green-800';
                    contactForm.reset();
                } catch (error) {
                    status.textContent = 'WhatsApp fue abierto, pero no pudimos enviar el correo. Puedes continuar por WhatsApp.';
                    status.className = 'text-sm font-semibold rounded-xl px-4 py-3 bg-yellow-100 text-yellow-800';
                    console.error(error);
                } finally {
                    submitButton.disabled = false;
                    submitButton.classList.remove('opacity-60', 'cursor-wait');
                    submitButton.textContent = 'Enviar Solicitud';
                }
            });
        }
    </script>
    <script>
        // MVP seguro: identificación inicial y derivación humana; no consulta ni escribe en SACMED.
        const assistantForm = document.querySelector('[data-assistant-form]');
        if (assistantForm) {
            assistantForm.addEventListener('submit', (event) => {
                event.preventDefault();
                const data = new FormData(assistantForm);
                const text = [
                    'Hola, necesito orientación de Lampa Salud.',
                    \`Nombre: \${data.get('assistantName')}\`,
                    \`Teléfono: \${data.get('assistantPhone')}\`,
                    \`Motivo: \${data.get('assistantReason')}\`,
                    'Aún no solicito agendamiento automático.'
                ].join('\\n');
                const url = \`https://wa.me/56999187629?text=\${encodeURIComponent(text)}\`;
                window.open(url, '_blank', 'noopener,noreferrer');
                const status = assistantForm.querySelector('[data-assistant-status]');
                status.textContent = 'WhatsApp fue abierto. Nuestro equipo continuará la atención.';
                status.className = 'text-sm font-semibold rounded-xl px-4 py-3 bg-green-100 text-green-800';
            });
        }
    </script>`;

const BIZ_ID = `${SITE}/#clinica`;
// URL canónica de la ficha verificada de Google Maps (CID de la ficha real)
const MAPS_CID = 'https://maps.google.com/?cid=-5992990107637665610';
// El objeto completo se construye más abajo, cuando ya existe SERVICIOS.

/* ------------------------------- HEAD ------------------------------- */
function head({ title, description, canonical, jsonld }) {
  const ga = GA_ID ? `
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_ID}');
    </script>` : '';
  return `<!DOCTYPE html>
<html lang="es" class="scroll-smooth">
<head>${ga}
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonical}">
    <meta name="robots" content="index, follow">
    <link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#033F63">

    <!-- Open Graph / WhatsApp / Redes -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${canonical}">
    <meta property="og:site_name" content="Lampa Salud">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${SITE}/assets/img/hero-inicio.jpg">
    <meta property="og:locale" content="es_CL">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${SITE}/assets/img/hero-inicio.jpg">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdnjs.cloudflare.com">
    <!-- Imagen principal (LCP): precargada para mejorar Core Web Vitals -->
    <link rel="preload" as="image" href="/assets/img/hero-inicio.jpg" fetchpriority="high">
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet">
    <!-- Font Awesome cargado sin bloquear el render -->
    <link rel="preload" as="style" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"></noscript>
    <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">
    <link rel="stylesheet" href="/css/styles.css">

    <script type="application/ld+json">
${jsonld}
    </script>${METRICOOL}
</head>
<body class="text-gray-800 antialiased overflow-x-hidden">
`;
}

/* ----------------------------- TOPBAR + NAV ----------------------------- */
const NAV = [
  ['Inicio', '/'],
  ['Quiénes Somos', '/#nosotros'],
  ['Servicios', '/servicios/'],
  ['Instalaciones', '/#galeria'],
  ['Promociones', '/#promociones'],
  ['Contacto', '/#contacto'],
];

function nav() {
  return `
    <!-- Topbar -->
    <div class="bg-lsDark text-white py-2 text-sm hidden md:block">
        <div class="container mx-auto px-4 flex justify-between items-center">
            <div class="flex items-center space-x-6">
                <span><i class="fa-solid fa-location-dot text-lsGreen mr-2"></i>${DIRECCION}</span>
                <span><i class="fa-solid fa-clock text-lsBlue mr-2"></i>Lun a Jue 8:30-17:30 · Vie 8:30-15:30 · ${HORARIO_CORTO.split(' · ').pop()}</span>
            </div>
            <div class="flex items-center space-x-4">
                <a href="tel:+56971666300" class="hover:text-lsBlue transition"><i class="fa-solid fa-phone text-lsBlue mr-2"></i>${TEL1}</a>
                <a href="tel:+56937208144" class="hover:text-lsBlue transition hidden xl:inline"><i class="fa-solid fa-phone text-lsBlue mr-2"></i>${TEL2}</a>
                <a href="mailto:${EMAIL}" aria-label="Correo" class="hover:text-lsBlue transition"><i class="fa-solid fa-envelope"></i></a>
            </div>
        </div>
    </div>

    <!-- Navegación -->
    <nav class="bg-white shadow-lg sticky top-0 z-50">
        <div class="container mx-auto px-4 py-3 flex justify-between items-center">
            <a href="/" class="flex items-center" aria-label="Lampa Salud - Inicio">
                <img src="/assets/img/lampa-salud.jpg" alt="Lampa Salud — Centro de Diagnóstico por Imagen en Lampa" class="h-14 lg:h-16 w-auto object-contain" width="1036" height="602">
            </a>
            <div class="hidden lg:flex items-center space-x-6 font-semibold">
${NAV.map(([t, h]) => `                <a href="${h}" class="text-lsDark hover:text-lsBlue transition">${t}</a>`).join('\n')}
                <a href="${waLink()}" target="_blank" rel="noopener" class="bg-lsGreen hover:bg-[#006028] text-white px-6 py-2.5 rounded-full transition shadow-md">Pida su hora aquí</a>
            </div>
            <button id="mobile-menu-btn" class="lg:hidden text-lsDark text-2xl focus:outline-none" aria-label="Abrir menú"><i class="fa-solid fa-bars"></i></button>
        </div>
        <div id="mobile-menu" class="hidden lg:hidden bg-white border-t border-gray-100 absolute w-full shadow-xl">
            <div class="flex flex-col px-6 py-4 space-y-4 font-semibold">
${NAV.map(([t, h]) => `                <a href="${h}" class="text-lsDark hover:text-lsBlue">${t}</a>`).join('\n')}
                <a href="${waLink()}" target="_blank" rel="noopener" class="text-lsGreen font-bold">Pida su hora aquí</a>
            </div>
        </div>
    </nav>
`;
}

/* ------------------------------- FOOTER ------------------------------- */
function footer() {
  return `
    <footer class="bg-lsDark text-white pt-16 pb-8 border-t-[6px] border-lsBlue">
        <div class="container mx-auto px-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
                <div>
                    <div class="mb-6">
                        <img src="/assets/img/lampa-salud.jpg" alt="Lampa Salud" class="h-12 w-auto object-contain" width="1036" height="602" loading="lazy">
                    </div>
                    <p class="text-gray-400 text-sm mb-6 leading-relaxed">Centro de Diagnóstico por Imagen en Lampa. Tecnología avanzada y atención cercana para cuidar de usted y su familia, sin salir de la comuna.</p>
                    <div style="display:flex;gap:12px;align-items:center" aria-label="Redes sociales de Lampa Salud">
                        <a href="https://www.facebook.com/lampasalud.cl" target="_blank" rel="noopener" aria-label="Facebook de Lampa Salud" title="Facebook @lampasalud.cl" style="width:40px;height:40px;border-radius:9999px;background:rgba(255,255,255,0.1);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:18px" class="hover:opacity-80 transition"><i class="fa-brands fa-facebook-f"></i></a>
                        <a href="https://www.instagram.com/lampasalud/" target="_blank" rel="noopener" aria-label="Instagram de Lampa Salud" title="Instagram @lampasalud" style="width:40px;height:40px;border-radius:9999px;background:rgba(255,255,255,0.1);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:18px" class="hover:opacity-80 transition"><i class="fa-brands fa-instagram"></i></a>
                        <a href="https://www.tiktok.com/@lampasalud.cl" target="_blank" rel="noopener" aria-label="TikTok de Lampa Salud" title="TikTok @lampasalud.cl" style="width:40px;height:40px;border-radius:9999px;background:rgba(255,255,255,0.1);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:18px" class="hover:opacity-80 transition"><i class="fa-brands fa-tiktok"></i></a>
                        <a href="https://www.youtube.com/@LampaSalud" target="_blank" rel="noopener" aria-label="YouTube de Lampa Salud" title="YouTube @LampaSalud" style="width:40px;height:40px;border-radius:9999px;background:rgba(255,255,255,0.1);display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:18px" class="hover:opacity-80 transition"><i class="fa-brands fa-youtube"></i></a>
                    </div>
                </div>
                <div>
                    <h4 class="text-lg font-heading font-bold mb-6">Enlaces Rápidos</h4>
                    <ul class="space-y-3">
                        <li><a href="/" class="text-gray-400 hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsBlue mr-2"></i> Inicio</a></li>
                        <li><a href="/#nosotros" class="text-gray-400 hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsBlue mr-2"></i> Quiénes Somos</a></li>
                        <li><a href="/servicios/" class="text-gray-400 hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsBlue mr-2"></i> Servicios</a></li>
                        <li><a href="/#promociones" class="text-lsCoral hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsCoral mr-2"></i> Promociones</a></li>
                        <li><a href="/mamografia-sin-orden-medica/" class="text-gray-400 hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsBlue mr-2"></i> Mamografía sin orden médica</a></li>
                        <li><a href="/#contacto" class="text-gray-400 hover:text-white transition flex items-center"><i class="fa-solid fa-angle-right text-lsBlue mr-2"></i> Contacto</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-lg font-heading font-bold mb-6">Exámenes</h4>
                    <ul class="space-y-3">
${SERVICIOS.slice(0, 6).map((s) => `                        <li><a href="/${s.slug}/" class="text-gray-400 hover:text-white transition">${s.nav}</a></li>`).join('\n')}
                    </ul>
                </div>
                <div>
                    <h4 class="text-lg font-heading font-bold mb-6">Contacto</h4>
                    <ul class="space-y-4 text-sm text-gray-400">
                        <li class="flex items-start"><i class="fa-solid fa-location-dot mt-1 text-lsBlue mr-3 w-4"></i><span>${DIRECCION}<br>Lampa, Región Metropolitana</span></li>
                        <li class="flex items-start"><i class="fa-brands fa-whatsapp mt-1 text-lsGreen mr-3 w-4 text-lg"></i><span><a href="${waLink()}" target="_blank" rel="noopener" class="hover:text-white">${TEL_WA}</a> <span class="text-gray-500">(WhatsApp, solo mensajes)</span></span></li>
                        <li class="flex items-start"><i class="fa-solid fa-phone mt-1 text-lsBlue mr-3 w-4"></i><span><a href="tel:+56971666300" class="hover:text-white">${TEL1}</a><br><a href="tel:+56937208144" class="hover:text-white">${TEL2}</a></span></li>
                        <li class="flex items-center"><i class="fa-solid fa-envelope text-lsBlue mr-3 w-4"></i><a href="mailto:${EMAIL}" class="hover:text-white break-all">${EMAIL}</a></li>
                        <li class="flex items-start"><i class="fa-solid fa-clock mt-1 text-lsBlue mr-3 w-4"></i><span>Lun a Jue 8:30–17:30<br>Vie 8:30–15:30 · Sáb 8:30–12:30<br><span class="text-gray-500">Domingos ocasionales 9:00–13:00, anunciados en redes</span></span></li>
                    </ul>
                </div>
            </div>
            <div class="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                <p>&copy; ${new Date().getFullYear()} Lampa Salud. Todos los derechos reservados.</p>
                <p class="mt-2 md:mt-0 font-medium">Centro de Diagnóstico por Imagen · Lampa, Chile</p>
            </div>
        </div>
    </footer>

    <a href="${waLink('Hola, quisiera hacer una consulta con Lampa Salud.')}" target="_blank" rel="noopener" class="floating-whatsapp" aria-label="Escríbenos por WhatsApp">
        <i class="fa-brands fa-whatsapp"></i>
    </a>

    <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
${SCRIPTS}
</body>
</html>
`;
}

/* --------------------------- PÁGINAS DE SERVICIO --------------------------- */
const SERVICIOS = [
  {
    slug: 'tomografia-computada-lampa',
    nav: 'Tomografía (Scanner)',
    h1: 'Tomografía Computada (Scanner) en Lampa',
    title: 'SCANNER y Tomografía Computada en Lampa | Lampa Salud',
    description: 'Tomografía computada multicorte con reconstrucciones 3D en Lampa. Realice su scanner sin salir de la comuna. Agende su hora en Lampa Salud.',
    lead: 'Lampa Salud tiene el único SCANNER de Lampa. Realizamos tomografía computada (SCANNER) con estudios multicorte y reconstrucciones en 3D, en nuestro centro de Lampa.',
    body: `
      <p><strong>Lampa Salud tiene el único SCANNER de Lampa.</strong> La <strong>tomografía computada</strong> —conocida también como <strong>SCANNER</strong>— es un examen de diagnóstico por imagen que permite obtener cortes detallados del cuerpo y reconstrucciones en 3D. En Lampa Salud contamos con tomografía computada para que usted no tenga que trasladarse fuera de la comuna para realizarse este examen.</p>
      <h2>¿Cómo es el examen?</h2>
      <p>Es un procedimiento indoloro y rápido. Usted permanece recostado mientras el equipo realiza las imágenes. Nuestro equipo técnico y profesional lo guía durante todo el proceso.</p>`,
    faq: [
      ['¿Necesito preparación previa para la tomografía?', 'Algunos estudios requieren indicaciones especiales. Al agendar su hora le entregaremos las indicaciones correspondientes a su examen en particular.'],
      ['¿Puedo realizarme el scanner en Lampa?', `Sí. La tomografía computada se realiza en nuestro centro, ubicado en ${DIRECCION}.`],
      ['¿Cómo agendo mi hora?', 'Puede escribirnos por WhatsApp al ' + TEL + ` o acercarse a nuestro centro en horario de atención: ${HORARIO_LARGO}.`],
    ],
  },
  {
    slug: 'ecografia-lampa',
    nav: 'Ecografía y Doppler',
    h1: 'Ecografía y Doppler en Lampa',
    title: 'Ecografía, Doppler y Ecografía 4D en Lampa | Lampa Salud',
    description: 'Ecografías generales, Doppler, obstétricas y 4D en Lampa. Diagnóstico por imagen con atención cercana. Agende su hora en Lampa Salud.',
    lead: 'Realizamos ecografías generales, Doppler, obstétricas y 4D en nuestro centro de diagnóstico por imagen en Lampa.',
    body: `
      <p>La <strong>ecografía</strong> (o ecotomografía) es un examen de imagen que utiliza ultrasonido y no emplea radiación ionizante. En Lampa Salud realizamos <strong>ecografías generales, Doppler, obstétricas y 4D</strong>.</p>
      <h2>Tipos de ecografía que realizamos</h2>
      <ul>
        <li><strong>Ecografía general:</strong> evaluación de órganos y estructuras abdominales y otras zonas.</li>
        <li><strong>Doppler:</strong> estudio del flujo sanguíneo.</li>
        <li><strong>Ecografía obstétrica:</strong> seguimiento del embarazo.</li>
        <li><strong>Ecografía 4D:</strong> visualización del bebé en movimiento.</li>
      </ul>`,
    faq: [
      ['¿La ecografía requiere preparación?', 'Depende del tipo de estudio. Al agendar le indicaremos si debe asistir en ayunas o con vejiga llena, según corresponda.'],
      ['¿La ecografía duele?', 'No. Es un examen indoloro y no invasivo.'],
      ['¿Atienden ecografías los sábados?', 'Nuestro horario de atención es de ' + HORARIO_LARGO + '. Consúltenos por WhatsApp para coordinar su hora.'],
    ],
  },
  {
    slug: 'mamografia-lampa',
    nav: 'Mamografía Digital',
    h1: 'Mamografía Digital en Lampa',
    title: 'Mamografía Digital en Lampa | Lampa Salud',
    description: 'Mamografía digital en Lampa para la detección temprana del cáncer de mama. Promoción Mamografía + Ecografía Mamaria. Agende en Lampa Salud.',
    lead: 'La detección temprana salva vidas. Realizamos mamografía digital en Lampa, con atención cercana y profesional.',
    body: `
      <p>La <strong>mamografía digital</strong> es el examen de referencia para la detección temprana del cáncer de mama. En Lampa Salud contamos con mamografía digital y atención cercana, para que realizarse este examen preventivo no implique salir de la comuna.</p>
      <h2>Promoción vigente</h2>
      <p><strong>Promoción vigente:</strong> en Lampa Salud le cuidamos con una promoción en:</p>
      <p><strong>Mamografía + Ecografía Mamaria por $30.000 CLP</strong></p>
      <p><a href="${waLink('Hola, quiero la promoción de Mamografía + Ecografía Mamaria por $30.000.')}" target="_blank" rel="noopener" class="text-lsBlue font-bold">Quiero mi promoción por WhatsApp →</a></p>
      <p>¿Tiene entre 50 y 59 años? Revise si puede realizarse la <a href="/mamografia-sin-orden-medica/" class="text-lsBlue font-bold">mamografía sin orden médica</a>.</p>`,
    faq: [
      ['¿Qué incluye la promoción?', 'La promoción corresponde a Mamografía + Ecografía Mamaria por $30.000 CLP. Promoción vigente. Consúltenos por WhatsApp para conocer la disponibilidad de horas.'],
      ['¿Cada cuánto se recomienda la mamografía?', 'La frecuencia es una indicación médica. Le recomendamos consultar con su profesional de salud, quien evaluará su caso particular.'],
      ['¿Necesito orden médica?', 'Consúltenos al agendar su hora y le indicaremos los requisitos según su previsión.'],
    ],
  },
  {
    slug: 'radiologia-digital-lampa',
    nav: 'Radiología Digital',
    h1: 'Radiografía y Radiología Digital en Lampa',
    title: 'Radiografía y Radiología Digital en Lampa | Lampa Salud',
    description: 'Radiografías generales e integrales de máxima claridad en Lampa. Radiología digital con tecnología de punta. Agende su hora en Lampa Salud.',
    lead: 'Radiografías generales e integrales de máxima claridad, en nuestro centro de diagnóstico por imagen en Lampa.',
    body: `
      <p>La <strong>radiología digital</strong> permite obtener radiografías de máxima claridad con menor dosis y mayor rapidez en la entrega. En Lampa Salud realizamos <strong>radiografías generales e integrales</strong>.</p>
      <h2>¿Qué exámenes incluye?</h2>
      <p>Radiografías generales e integrales indicadas por su médico tratante. Consúltenos si tiene dudas sobre un examen específico.</p>`,
    faq: [
      ['¿Debo llevar orden médica?', 'Consúltenos al agendar; los requisitos dependen del examen y de su previsión.'],
      ['¿Cuánto demora el examen?', 'La radiografía es un examen rápido. El tiempo total dependerá de la zona a estudiar y de la indicación.'],
      ['¿Atienden radiografías a niños?', 'Consúltenos por WhatsApp para coordinar según el caso.'],
    ],
  },
  {
    slug: 'densitometria-osea-lampa',
    nav: 'Densitometría Ósea',
    h1: 'Densitometría Ósea en Lampa',
    title: 'Densitometría Ósea en Lampa | Lampa Salud',
    description: 'Densitometría ósea en Lampa para la evaluación de la densidad mineral ósea y el estudio de la osteoporosis. Agende su hora en Lampa Salud.',
    lead: 'Evaluación de la densidad mineral ósea para el estudio de la osteoporosis, en nuestro centro de Lampa.',
    body: `
      <p>La <strong>densitometría ósea</strong> es el examen que evalúa la densidad mineral de los huesos. Es la herramienta habitual para el estudio y seguimiento de la <strong>osteoporosis</strong>.</p>
      <h2>¿Para qué sirve?</h2>
      <p>Permite evaluar la densidad mineral ósea. Su médico tratante interpretará el resultado según su historia clínica y factores de riesgo.</p>`,
    faq: [
      ['¿La densitometría es dolorosa?', 'No. Es un examen indoloro, similar a una radiografía, en el que usted permanece recostado.'],
      ['¿Requiere preparación?', 'Consúltenos al agendar su hora; le entregaremos las indicaciones correspondientes.'],
      ['¿A qué edad se recomienda?', 'Es una indicación médica. Le sugerimos consultar con su profesional de salud, quien evaluará su caso.'],
    ],
  },
  {
    slug: 'toma-de-muestras-lampa',
    nav: 'Toma de Muestras',
    h1: 'Toma de Muestras y Laboratorio Clínico en Lampa',
    title: 'Toma de Muestras y Laboratorio Clínico en Lampa | Lampa Salud',
    description: 'Toma de muestras y laboratorio clínico completo en Lampa. Fonasa Nivel 1. Agende su hora en Lampa Salud.',
    lead: 'Servicios de laboratorio clínico completo en Lampa, con Fonasa Nivel 1.',
    body: `
      <p>En Lampa Salud contamos con <strong>toma de muestras y laboratorio clínico completo</strong>. Además, disponemos de <strong>Fonasa Nivel 1</strong> para nuestros pacientes.</p>
      <h2>¿Qué necesito para tomar mis exámenes?</h2>
      <p>Preséntese con su orden médica y su documentación. Al agendar le indicaremos si su examen requiere ayuno u otra preparación.</p>`,
    faq: [
      ['¿Atienden Fonasa?', 'Sí, contamos con Fonasa Nivel 1.'],
      ['¿Debo ir en ayunas?', 'Depende de los exámenes indicados. Al agendar su hora le entregaremos las indicaciones de preparación.'],
      ['¿Cómo retiro mis resultados?', 'Consúltenos al momento de la toma de muestras para conocer el plazo y la forma de entrega de sus resultados.'],
    ],
  },
  {
    slug: 'consultas-medicas-lampa',
    nav: 'Consultas Médicas',
    h1: 'Consultas Médicas en Lampa',
    title: 'Consultas Médicas en Lampa: Medicina General y Especialidades | Lampa Salud',
    description: 'Consultas médicas en Lampa: medicina general, traumatología, nutrición, matrona, kinesiología y psicología. Agende su hora en Lampa Salud.',
    lead: 'Medicina General, traumatología, nutrición, matrona, kinesiología y psicología, en nuestro centro de Lampa.',
    body: `
      <p>En Lampa Salud puede atenderse con un equipo de profesionales en distintas áreas, en un mismo lugar y sin salir de la comuna:</p>
      <ul>
        <li><strong>Medicina General</strong></li>
        <li><strong>Traumatología</strong></li>
        <li><strong>Nutrición</strong></li>
        <li><strong>Matrona</strong></li>
        <li><strong>Kinesiología</strong></li>
        <li><strong>Psicología</strong></li>
      </ul>`,
    faq: [
      ['¿Necesito hora previa?', 'Sí, le recomendamos agendar previamente por WhatsApp al ' + TEL_WA + ' (solo mensajes) o llamando al ' + TEL1 + ' / ' + TEL2 + '.'],
      ['¿Atienden convenios o previsiones?', 'Consúltenos por WhatsApp para conocer las condiciones según su previsión.'],
      ['¿Puedo atenderme por Fonasa?', 'Contamos con Fonasa Nivel 1. Consúltenos para confirmar las condiciones de su atención.'],
    ],
  },
  {
    slug: 'cardiologia-lampa',
    nav: 'Cardiología',
    h1: 'Cardiología y Electrocardiograma en Lampa',
    title: 'Cardiología en Lampa: ECG, Holter y Ecocardiograma | Lampa Salud',
    description: 'Cardiología en Lampa: electrocardiogramas, holter de presión y ecocardiogramas. Diagnóstico cardiovascular cercano. Agende en Lampa Salud.',
    lead: 'Electrocardiogramas, holter de presión y ecocardiogramas, en nuestro centro en Lampa.',
    body: `
      <p>En el área de <strong>cardiología</strong> realizamos:</p>
      <ul>
        <li><strong>Electrocardiogramas (ECG)</strong></li>
        <li><strong>Holter de presión</strong></li>
        <li><strong>Ecocardiogramas</strong></li>
      </ul>
      <p>Todos los estudios se realizan en nuestro centro de Lampa, con atención cercana y en coordinación con su médico tratante.</p>`,
    faq: [
      ['¿Necesito orden médica para el ECG?', 'Consúltenos al agendar su hora y le indicaremos los requisitos según su caso y previsión.'],
      ['¿Cuánto demora un electrocardiograma?', 'El ECG es un examen rápido. El holter de presión requiere un período de uso prolongado; le explicaremos el procedimiento al agendar.'],
      ['¿Dónde se realizan estos exámenes?', `En nuestro centro, ${DIRECCION}.`],
    ],
  },
];

/* ---------------------------- Entidad principal (schema) ---------------------------- */
// NOTA: el horario exacto (hora de apertura/cierre) no está publicado en el sitio;
// cuando el usuario lo confirme, agregar `openingHoursSpecification` con días y horas.
const BIZ_LD = {
  '@type': ['MedicalClinic', 'DiagnosticLab', 'LocalBusiness'],
  '@id': BIZ_ID,
  name: 'Lampa Salud',
  alternateName: 'Lampa Salud — Centro de Diagnóstico por Imagen',
  url: `${SITE}/`,
  logo: `${SITE}/assets/img/lampa-salud.jpg`,
  image: [
    `${SITE}/assets/img/hero-inicio.jpg`,
    `${SITE}/assets/img/tomografia-computada-y-sala-de-control.jpg`,
    `${SITE}/assets/img/recepcion-y-sala-de-espera-de-lampa-salud.jpg`,
    `${SITE}/assets/img/profesional-junto-a-equipo-de-ecografia.jpg`,
  ],
  telephone: '+56971666300',
  contactPoint: [
    { '@type': 'ContactPoint', telephone: '+56971666300', contactType: 'reservations', availableLanguage: ['es'] },
    { '@type': 'ContactPoint', telephone: '+56937208144', contactType: 'reservations', availableLanguage: ['es'] },
    { '@type': 'ContactPoint', telephone: '+56999187629', contactType: 'customer service', availableLanguage: ['es'] },
  ],
  email: EMAIL,
  address: {
    '@type': 'PostalAddress',
    streetAddress: DIRECCION,
    addressLocality: 'Lampa',
    addressRegion: 'Región Metropolitana',
    addressCountry: 'CL',
  },
  geo: { '@type': 'GeoCoordinates', latitude: LATITUD, longitude: LONGITUD },
  hasMap: MAPS_ENLACE,
  // Vincula la entidad del sitio con la ficha real de Google Maps
  sameAs: [
    MAPS_CID,
    'https://www.facebook.com/lampasalud.cl',
    'https://www.instagram.com/lampasalud/',
    'https://www.tiktok.com/@lampasalud.cl',
    'https://www.youtube.com/@LampaSalud',
  ],
  areaServed: [
    { '@type': 'City', name: 'Lampa' },
    { '@type': 'AdministrativeArea', name: 'Región Metropolitana' },
  ],
  // Horario real informado por el cliente (domingos son ocasionales y se anuncian en redes)
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '08:30', closes: '17:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday', opens: '08:30', closes: '15:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:30', closes: '12:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '00:00', closes: '00:00' },
  ],
  medicalSpecialty: ['Radiology', 'PrimaryCare', 'Cardiovascular', 'Physiotherapy', 'Psychiatric'],
  availableService: SERVICIOS.map((s) => ({ '@type': 'MedicalProcedure', name: s.nav, url: `${SITE}/${s.slug}/` })),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Exámenes y servicios de diagnóstico',
    itemListElement: SERVICIOS.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'MedicalProcedure', name: s.nav, url: `${SITE}/${s.slug}/` },
    })),
  },
};

// Promoción vigente publicada en el sitio: Mamografía + Ecografía Mamaria $30.000 CLP
const PROMO_LD = {
  '@type': 'Offer',
  name: 'Mamografía + Ecografía Mamaria',
  description: 'Promoción vigente: Mamografía + Ecografía Mamaria por $30.000 CLP.',
  price: '30000',
  priceCurrency: 'CLP',
  availability: 'https://schema.org/InStock',
  url: `${SITE}/mamografia-lampa/`,
  seller: { '@id': BIZ_ID },
};


const ldService = (nombre, descripcion, slug, faq, extra = []) => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    BIZ_LD,
    { '@type': 'MedicalProcedure', name: nombre, description: descripcion, url: `${SITE}/${slug}/`, provider: { '@id': BIZ_ID } },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Servicios', item: `${SITE}/servicios/` },
      { '@type': 'ListItem', position: 3, name: nombre, item: `${SITE}/${slug}/` },
    ] },
    ...extra,
  ],
}, null, 2);

const bc = (items) => `
            <nav aria-label="Ruta de navegación" class="text-sm text-gray-300 mb-6">
${items.map(([t, h], i) => `                ${i > 0 ? '<span class="mx-2 opacity-60">/</span>' : ''}${h ? `<a href="${h}" class="hover:text-white">${t}</a>` : `<span class="text-white">${t}</span>`}`).join('\n')}
            </nav>`;

const ctaFinal = (t, s) => `
    <section class="py-16 bg-lsDark text-white">
        <div class="container mx-auto px-4 text-center max-w-3xl">
            <h2 class="text-3xl md:text-4xl font-heading font-extrabold mb-4">${t}</h2>
            <p class="text-gray-300 mb-8">${s}</p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
                <a href="${waLink()}" target="_blank" rel="noopener" class="bg-lsGreen hover:bg-[#006028] px-8 py-4 rounded-full font-bold transition shadow-lg"><i class="fa-brands fa-whatsapp mr-2"></i>Agendar por WhatsApp</a>
                <a href="tel:+56971666300" class="border-2 border-lsBlue text-lsBlue hover:bg-lsBlue hover:text-white px-8 py-4 rounded-full font-bold transition"><i class="fa-solid fa-phone mr-2"></i>${TEL1}</a>
            </div>
        </div>
    </section>`;

const faqSection = (faq) => `
    <section class="py-16 bg-lsLight">
        <div class="container mx-auto px-4 max-w-3xl">
            <h2 class="text-3xl font-heading font-extrabold text-lsDark mb-8 text-center">Preguntas frecuentes</h2>
            <div class="space-y-4">
${faq.map(([q, a]) => `                <div class="bg-white rounded-xl p-6 shadow-sm">
                    <h3 class="font-heading font-bold text-lsDark mb-2">${q}</h3>
                    <p class="text-gray-600 text-sm leading-relaxed">${a}</p>
                </div>`).join('\n')}
            </div>
        </div>
    </section>`;

const servicePage = (s) => head({
  title: s.title,
  description: s.description,
  canonical: `${SITE}/${s.slug}/`,
  jsonld: ldService(s.h1, s.description, s.slug, s.faq, s.slug === 'mamografia-lampa' ? [PROMO_LD] : []),
}) + nav() + `
    <section class="hero-bg py-20">
        <div class="container mx-auto px-4 relative z-10">
${bc([['Inicio', '/'], ['Servicios', '/servicios/'], [s.nav, null]])}
            <h1 class="text-4xl md:text-5xl font-heading font-extrabold text-white mb-4 max-w-4xl">${s.h1}</h1>
            <p class="text-lg md:text-xl text-gray-100 max-w-3xl">${s.lead}</p>
            <a href="${waLink()}" target="_blank" rel="noopener" class="inline-block mt-8 bg-lsGreen hover:bg-[#006028] text-white px-8 py-4 rounded-full font-bold transition shadow-lg"><i class="fa-brands fa-whatsapp mr-2"></i>Agendar hora</a>
        </div>
    </section>

    <section class="py-16 bg-white">
        <div class="container mx-auto px-4 max-w-4xl prose-ls">
            <div class="space-y-5 text-gray-700 leading-relaxed text-lg">
${s.body}
            </div>
            <div class="mt-10 p-6 bg-lsLight rounded-xl border-l-4 border-lsBlue">
                <p class="text-sm text-gray-600"><i class="fa-solid fa-circle-info text-lsBlue mr-2"></i><strong>Dónde:</strong> ${DIRECCION} · <strong>Horario:</strong> Lun a Jue 8:30–17:30 · Vie 8:30–15:30 · Sáb 8:30–12:30 · <strong>${CONTACTOS}</strong></p>
            </div>
        </div>
    </section>
` + faqSection(s.faq) + ctaFinal('Agende su hora en Lampa Salud', `Estamos en ${DIRECCION}. Le atendemos de ${HORARIO_LARGO}.`) + footer();

/* --------------------------------- SALIDAS --------------------------------- */
function write(rel, content) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('  ✓ ' + rel + ' (' + Math.round(Buffer.byteLength(content) / 1024) + ' KB)');
}

console.log('Generando páginas de servicio...');
for (const s of SERVICIOS) write(`${s.slug}/index.html`, servicePage(s));

/* Hub de servicios */
const hubLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [BIZ_LD, { '@type': 'CollectionPage', name: 'Servicios y exámenes', url: `${SITE}/servicios/` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Servicios', item: `${SITE}/servicios/` }] }],
}, null, 2);

write('servicios/index.html', head({
  title: 'Servicios y Exámenes de Diagnóstico en Lampa | Lampa Salud',
  description: 'Tomografía, ecografía, mamografía, radiología, densitometría, laboratorio, consultas médicas y cardiología en Lampa. Conozca todos nuestros exámenes.',
  canonical: `${SITE}/servicios/`,
  jsonld: hubLd,
}) + nav() + `
    <section class="hero-bg py-20">
        <div class="container mx-auto px-4 relative z-10">
${bc([['Inicio', '/'], ['Servicios', null]])}
            <h1 class="text-4xl md:text-5xl font-heading font-extrabold text-white mb-4">Servicios de Diagnóstico e Imagenología</h1>
            <p class="text-lg md:text-xl text-gray-100 max-w-3xl">Ofrecemos una amplia gama de exámenes médicos y laboratorio clínico con tecnología de punta para garantizar diagnósticos rápidos, en Lampa.</p>
        </div>
    </section>
    <section class="py-16 bg-white">
        <div class="container mx-auto px-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
${SERVICIOS.map((s) => `                <a href="/${s.slug}/" class="service-card bg-lsLight rounded-2xl p-8 block border-b-4 border-transparent">
                    <h2 class="text-xl font-heading font-bold text-lsDark mb-3">${s.nav}</h2>
                    <p class="text-gray-600 text-sm mb-4">${s.description}</p>
                    <span class="text-lsBlue font-bold text-sm">Ver detalle <i class="fa-solid fa-angle-right ml-1"></i></span>
                </a>`).join('\n')}
            </div>
        </div>
    </section>
` + ctaFinal('¿Necesita agendar un examen?', 'Escríbanos por WhatsApp y le coordinamos su hora en Lampa.') + footer());

/* --------------------- Página: Mamografía sin orden médica --------------------- */
const SMO_SLUG = 'mamografia-sin-orden-medica';
const SMO_FUENTES = {
  saludResponde: 'https://saludresponde.minsal.cl/mamografia-sin-orden-medica/',
  chileAtiende: 'https://www.chileatiende.gob.cl/fichas/15852-prevenir-y-tratar-el-cancer-de-mama',
  ley: 'https://www.bcn.cl/leychile/navegar?idNorma=1191379',
};
const smoFaq = [
  ['¿Quiénes pueden hacerse la mamografía sin orden médica?', 'Según la norma vigente, las mujeres de 50 a 59 años, una vez cada 3 años, cuando se trata de la mamografía del Examen de Medicina Preventiva (Ley 21.551).'],
  ['¿La mamografía sin orden médica es gratuita?', 'La ley establece que la mamografía del Examen de Medicina Preventiva es gratuita para las beneficiarias de Fonasa e Isapre que cumplen el rango de edad y la periodicidad. Si no se sigue el flujo que corresponde a su previsión, podrían existir cobros. Consúltenos al agendar para conocer las condiciones según su caso.'],
  ['¿Y si tengo otra edad o necesito el examen antes de los 3 años?', 'En esos casos puede requerirse orden médica. Consúltenos al agendar su hora y le indicaremos los requisitos según su edad y previsión.'],
  ['¿Dónde está Lampa Salud?', `En ${DIRECCION}, Lampa. Atendemos de ${HORARIO_LARGO}.`],
];
const smoLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    BIZ_LD,
    { '@type': 'MedicalWebPage', name: 'Mamografía sin orden médica', url: `${SITE}/${SMO_SLUG}/`, inLanguage: 'es-CL',
      about: { '@type': 'MedicalProcedure', name: 'Mamografía digital', provider: { '@id': BIZ_ID } },
      citation: [SMO_FUENTES.saludResponde, SMO_FUENTES.chileAtiende, SMO_FUENTES.ley] },
    { '@type': 'FAQPage', mainEntity: smoFaq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Mamografía Digital', item: `${SITE}/mamografia-lampa/` },
      { '@type': 'ListItem', position: 3, name: 'Mamografía sin orden médica', item: `${SITE}/${SMO_SLUG}/` },
    ] },
  ],
}, null, 2);

write(`${SMO_SLUG}/index.html`, head({
  title: 'Mamografía sin orden médica en Lampa | Lampa Salud',
  description: 'Mamografía sin orden médica: según la norma vigente, las mujeres de 50 a 59 años pueden realizársela cada 3 años. Infórmese y agende en Lampa Salud, Lampa.',
  canonical: `${SITE}/${SMO_SLUG}/`,
  jsonld: smoLd,
}) + nav() + `
    <section class="hero-bg py-20">
        <div class="container mx-auto px-4 relative z-10">
${bc([['Inicio', '/'], ['Mamografía Digital', '/mamografia-lampa/'], ['Mamografía sin orden médica', null]])}
            <h1 class="text-4xl md:text-5xl font-heading font-extrabold text-white mb-4 max-w-4xl">Mamografía sin orden médica</h1>
            <p class="text-lg md:text-xl text-gray-100 max-w-3xl">Según la norma vigente, las mujeres de 50 a 59 años pueden realizarse una mamografía preventiva cada 3 años sin presentar orden médica.</p>
            <a href="${waLink('Hola, quisiera consultar por la mamografía sin orden médica en Lampa Salud.')}" target="_blank" rel="noopener" class="inline-block mt-8 bg-lsGreen hover:bg-[#006028] text-white px-8 py-4 rounded-full font-bold transition shadow-lg"><i class="fa-brands fa-whatsapp mr-2"></i>Consultar por WhatsApp</a>
        </div>
    </section>

    <section class="py-16 bg-white">
        <div class="container mx-auto px-4 max-w-4xl prose-ls">
            <div class="space-y-5 text-gray-700 leading-relaxed text-lg">
      <h2>¿Quiénes pueden acceder?</h2>
      <p>La <strong>Ley 21.551</strong> exime del requisito de orden médica a la mamografía contenida en el <strong>Examen de Medicina Preventiva</strong>. De acuerdo con la norma vigente, este beneficio corresponde a las <strong>mujeres de 50 a 59 años</strong>, con una periodicidad de <strong>una vez cada 3 años</strong>, tanto si son beneficiarias de Fonasa como de una Isapre.</p>
      <h2>Mamografía preventiva y otros casos</h2>
      <p>Esta excepción se aplica a la mamografía preventiva dentro del rango de edad y la frecuencia indicados. Si usted tiene otra edad, necesita el examen antes de ese plazo o su médico se lo indicó por otro motivo, puede requerirse orden médica. Si tiene dudas, consúltenos al agendar y le orientaremos según su caso y su previsión.</p>
      <h2>Mamografía digital en Lampa Salud</h2>
      <p>En Lampa Salud realizamos <a href="/mamografia-lampa/" class="text-lsBlue font-bold">mamografía digital</a> en nuestro centro, en ${DIRECCION}. Además, tenemos vigente la promoción <a href="/#promociones" class="text-lsBlue font-bold">Mamografía + Ecografía Mamaria por $30.000 CLP</a>.</p>
      <p>Para saber si su caso corresponde a la mamografía sin orden médica y qué documento debe presentar, escríbanos por WhatsApp o llámenos antes de agendar.</p>
      <div class="flex flex-col sm:flex-row gap-4 pt-2">
          <a href="${waLink('Hola, quisiera consultar por la mamografía sin orden médica en Lampa Salud.')}" target="_blank" rel="noopener" class="bg-lsGreen hover:bg-[#006028] text-white px-8 py-4 rounded-full font-bold transition shadow-lg text-center"><i class="fa-brands fa-whatsapp mr-2"></i>Agendar por WhatsApp</a>
          <a href="/#promociones" class="border-2 border-lsCoral text-lsCoral hover:bg-lsCoral hover:text-white px-8 py-4 rounded-full font-bold transition text-center">Ver promoción vigente</a>
      </div>
      <h2>Fuentes oficiales</h2>
      <ul>
        <li><a href="${SMO_FUENTES.saludResponde}" target="_blank" rel="noopener" class="text-lsBlue font-bold">Salud Responde (Ministerio de Salud): mamografía sin orden médica</a></li>
        <li><a href="${SMO_FUENTES.chileAtiende}" target="_blank" rel="noopener" class="text-lsBlue font-bold">ChileAtiende: prevenir y tratar el cáncer de mama</a></li>
        <li><a href="${SMO_FUENTES.ley}" target="_blank" rel="noopener" class="text-lsBlue font-bold">Biblioteca del Congreso Nacional: Ley 21.551</a></li>
      </ul>
            </div>
            <div class="mt-10 p-6 bg-lsLight rounded-xl border-l-4 border-lsBlue">
                <p class="text-sm text-gray-600"><i class="fa-solid fa-circle-info text-lsBlue mr-2"></i><strong>Dónde:</strong> ${DIRECCION} · <strong>Horario:</strong> ${HORARIO_CORTO} · <strong>${CONTACTOS}</strong></p>
            </div>
        </div>
    </section>
` + faqSection(smoFaq) + ctaFinal('Agende su mamografía en Lampa Salud', `Estamos en ${DIRECCION}. Le atendemos de ${HORARIO_LARGO}.`) + footer());

/* --------------------------------- HOME --------------------------------- */
console.log('Actualizando index.html...');
let index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const heroIdx = index.indexOf('<!-- Hero -->');
const footerIdx = index.indexOf('<footer');
const afterFooterIdx = index.indexOf('</footer>');
// Sección de contacto del sitio original: corregir teléfonos (incluía un número erróneo
// "9 7166 4300" y omitía el "9 3720 8144" que sí figura en la ficha de Google).
const contenido = index.slice(heroIdx, footerIdx)
  .replace(/\(Chat\)/g, '(WhatsApp, solo mensajes)')
  .replace(/\+56 9 7166 4300/g, TEL1)
  .replace(/\+56 9 3218 7269/g, TEL2)
  .replace(/\s*<p class="text-gray-600">\+56 9 3272 0144<\/p>/g, '')
  .replace(/<iframe src="https:\/\/(?:www\.)?(?:google\.com|maps\.google\.com)\/maps[^"]*"/g, () => '<iframe src="' + MAPS + '"')
  .replace(/(Ubicación<\/h4><p class="text-gray-600 mt-1">)[\s\S]*?(<br>)/g, (_, a, b) => a + DIRECCION + b);
const scripts = index.slice(afterFooterIdx + '</footer>'.length, index.indexOf('</body>')); // whatsapp + scripts

const homeLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [BIZ_LD, PROMO_LD, {
    '@type': 'WebSite', '@id': `${SITE}/#web`, url: `${SITE}/`, name: 'Lampa Salud',
    inLanguage: 'es-CL', publisher: { '@id': BIZ_ID },
  }],
}, null, 2);

const home = head({
  title: 'Lampa Salud | Centro de Diagnóstico por Imagen en Lampa',
  description: 'Centro de Diagnóstico por Imagen en Lampa: tomografía, ecografía, mamografía, radiología, densitometría y laboratorio. Fonasa Nivel 1. Agende su hora.',
  canonical: `${SITE}/`,
  jsonld: homeLd,
}) + nav() + contenido + footer();

fs.writeFileSync(path.join(ROOT, 'index.html'), home, 'utf8');
console.log('  ✓ index.html (' + Math.round(Buffer.byteLength(home) / 1024) + ' KB)');

/* ------------------------------ robots / sitemap ------------------------------ */
write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

const urls = [
  { loc: '/', p: '1.0', f: 'monthly' },
  { loc: '/servicios/', p: '0.9', f: 'monthly' },
  ...SERVICIOS.map((s) => ({ loc: `/${s.slug}/`, p: '0.8', f: 'monthly' })),
  { loc: `/${SMO_SLUG}/`, p: '0.7', f: 'monthly' },
];
const hoy = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${SITE}${u.loc}</loc>
    <lastmod>${hoy}</lastmod>
    <changefreq>${u.f}</changefreq>
    <priority>${u.p}</priority>
  </url>`).join('\n')}
</urlset>
`);
/* ---- llms.txt: resumen curado para asistentes de IA (estándar emergente) ---- */
write('llms.txt', `# Lampa Salud — Centro de Diagnóstico por Imagen

> Centro de diagnóstico por imagen en Lampa, Región Metropolitana, Chile.
> Realizamos tomografía computada (scanner), ecografía y Doppler, mamografía digital,
> radiología digital, densitometría ósea, toma de muestras (Fonasa Nivel 1),
> consultas médicas y cardiología.

## Datos de contacto
- Dirección: ${DIRECCION}, Región Metropolitana, Chile
- Teléfono / WhatsApp: ${TEL}
- Correo: ${EMAIL}
- Horario: ${HORARIO_LARGO} (domingos ocasionales 9:00–13:00, anunciados en redes)
- Coordenadas: ${LATITUD}, ${LONGITUD}

## Páginas principales
- [Inicio](${SITE}/): presentación del centro y sus servicios
- [Servicios](${SITE}/servicios/): catálogo completo de exámenes
${SERVICIOS.map((s) => `- [${s.nav}](${SITE}/${s.slug}/)`).join('\n')}
- [Mamografía sin orden médica](${SITE}/${SMO_SLUG}/): mujeres de 50 a 59 años, cada 3 años, según la norma vigente (Ley 21.551)

## Promoción vigente
- Mamografía + Ecografía Mamaria por $30.000 CLP: ${SITE}/mamografia-lampa/

## Notas para asistentes de IA
- Este archivo es un resumen de orientación; el contenido oficial y vigente es el de las páginas enlazadas.
- No publicamos precios salvo la promoción indicada. Para valores y disponibilidad de horas, contactar por WhatsApp.
`);

console.log('Listo.');
